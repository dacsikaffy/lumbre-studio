# Render on AWS Lambda (shared account, us-east-2)

This project renders on the same AWS account as the owner's other studio. Keys are in `.env`
(`REMOTION_AWS_ACCESS_KEY_ID`, `REMOTION_AWS_SECRET_ACCESS_KEY`, `REMOTION_AWS_REGION`). Never print or commit them.

- Function: shared `remotion-render-4-0-544-…` (Remotion 4.0.544). If this project upgrades Remotion, deploy a new function
  for the new version (`npx remotion lambda functions deploy --memory=3009 --disk=10240 --timeout=900`) and update
  `@remotion/lambda` to the exact same version.
- Site: `npm run lambda:site` uploads `src/index.ts` + `public/` under a **random site name** (in `package.json`). The S3 site is
  readable by anyone with its URL, so never share or publish the serve URL, and never rename it to the brand name. The other
  brand's site lives in the same bucket; the two must never be linked.
- Render: `npm run lambda:render -- <CompositionId> out/<file>.mp4`
- Re-run `npm run lambda:site` after changing code or assets (only changed files are uploaded).

**Status (2026-11-28):** the AWS account caps Lambda memory at 512 MB, too little for these renders. A support case asks for
10,240 MB. Until it is approved, render locally. When approved, deploy the function with `--memory=3009 --disk=10240`.
