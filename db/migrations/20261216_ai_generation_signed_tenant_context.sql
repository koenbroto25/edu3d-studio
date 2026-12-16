-- Harden tenant RLS context against forged application-settable PostgreSQL GUCs.
-- Provision the same 32-byte hex secret in AI_TENANT_CONTEXT_SECRET and this table
-- using a privileged migration/operator identity. Runtime roles cannot read the secret.

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;

DO $$
DECLARE
  target_schema name := current_schema();
  crypto_schema name;
BEGIN
  SELECT namespace.nspname INTO crypto_schema
    FROM pg_extension extension
    JOIN pg_namespace namespace ON namespace.oid = extension.extnamespace
   WHERE extension.extname = 'pgcrypto';
  IF crypto_schema IS NULL THEN
    RAISE EXCEPTION 'pgcrypto extension is unavailable; install it with a privileged migration identity';
  END IF;

  EXECUTE format(
    'CREATE TABLE IF NOT EXISTS %I.ai_generation_tenant_context_secret (
       singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton = true),
       secret bytea NOT NULL CHECK (octet_length(secret) = 32),
       created_at timestamptz NOT NULL DEFAULT now()
     )',
    target_schema
  );

  EXECUTE format($ddl$
    CREATE OR REPLACE FUNCTION %I.ai_generation_tenant_context_matches(
      expected_workspace text,
      expected_owner text
    )
    RETURNS boolean
    LANGUAGE plpgsql
    STABLE
    SECURITY DEFINER
    SET search_path = pg_catalog, %I, %I
    AS $function$
    DECLARE
      stored_secret bytea;
      workspace_setting text := NULLIF(current_setting('app.workspace_id', true), '');
      owner_setting text := NULLIF(current_setting('app.owner_id', true), '');
      provided_signature text := NULLIF(current_setting('app.tenant_signature', true), '');
    BEGIN
      IF expected_workspace IS NULL
        OR expected_owner IS NULL
        OR expected_workspace IS DISTINCT FROM workspace_setting
        OR expected_owner IS DISTINCT FROM owner_setting
        OR provided_signature IS NULL
        OR provided_signature !~ '^[0-9a-f]{64}$'
      THEN
        RETURN false;
      END IF;

      SELECT secret
        INTO stored_secret
        FROM ai_generation_tenant_context_secret
       WHERE singleton = true;

      IF stored_secret IS NULL THEN
        RETURN false;
      END IF;

      RETURN provided_signature = encode(
        hmac(
          convert_to(expected_workspace || E'\n' || expected_owner, 'UTF8'),
          stored_secret,
          'sha256'
        ),
        'hex'
      );
    END
    $function$
  $ddl$, target_schema, target_schema, crypto_schema);

  EXECUTE format(
    'REVOKE ALL ON %I.ai_generation_tenant_context_secret FROM PUBLIC, edu3d_ai_api, edu3d_ai_worker',
    target_schema
  );
  EXECUTE format(
    'REVOKE ALL ON FUNCTION %I.ai_generation_tenant_context_matches(text,text) FROM PUBLIC',
    target_schema
  );
  EXECUTE format(
    'GRANT EXECUTE ON FUNCTION %I.ai_generation_tenant_context_matches(text,text) TO edu3d_ai_api',
    target_schema
  );
END
$$;

DROP POLICY IF EXISTS ai_generation_jobs_api_tenant ON ai_generation_jobs;
CREATE POLICY ai_generation_jobs_api_tenant
  ON ai_generation_jobs FOR ALL TO edu3d_ai_api
  USING (ai_generation_tenant_context_matches(workspace_id, owner_id))
  WITH CHECK (ai_generation_tenant_context_matches(workspace_id, owner_id));

COMMENT ON POLICY ai_generation_jobs_api_tenant ON ai_generation_jobs IS
  'API access requires a server-generated HMAC tenant signature verified by a SECURITY DEFINER function; runtime roles cannot read the signing secret.';
