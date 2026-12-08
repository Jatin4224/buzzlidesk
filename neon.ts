import { defineConfig } from "@neon/config/v1"

/**
 * Neon services for BuzzliDesk (docs/TECH-STACK.md sections 6, 8, 9 and 10).
 * Deploy with `neon deploy`; nothing here has been applied to a project yet.
 */
export default defineConfig({
  auth: true,
  aiGateway: true,
  buckets: {
    uploads: { access: "private" },
    "profile-images": { access: "public_read" },
  },
  functions: {
    jobs: {
      name: "Jobs",
      source: "./apps/functions/src/index.ts",
      env: {
        FUNCTIONS_SECRET: {
          value: process.env.FUNCTIONS_SECRET,
          required: true,
        },
      },
    },
  },
  triggers: {
    sourceuploaded: {
      type: "storage_object_created",
      function: "jobs",
      bucket: "uploads",
      prefix: "workspaces/",
      functionPath: "/triggers/source-uploaded",
    },
    autoclose: {
      type: "schedule",
      function: "jobs",
      cron: "*/15 * * * *",
      functionPath: "/triggers/auto-close",
    },
  },
  branch: () => ({}),
})
