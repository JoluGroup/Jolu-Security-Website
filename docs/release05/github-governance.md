# GitHub governance for a sole owner (Release 05, lane I)

Prepared 2026-11-30. Read-only. **Repository visibility is NOT to be changed and spending is NOT authorised by this document.** No repository setting was changed, nothing was purchased, nothing was sent to GitHub Support. Facts from official GitHub pages read 2026-11-30 (GitHub Docs pages are undated). Proposal-level material already in `docs/seo/governance-codeowners-proposal.md` is referenced, not repeated; this file adds the plan, the private-repo facts and the escalation draft. Asset exposure facts: `docs/release04b/operational-readiness.md` D, `docs/assets/legacy-exposure-and-production-proposal.md`.

## 1. Price and plan requirements

| Question | Finding | Source | Status |
| --- | --- | --- | --- |
| Current GitHub Pro price | **Not shown on any current official page I could read.** github.com/pricing lists only Free $0, Team $4/user/month, Enterprise $21/user/month and does not mention Pro; the plans doc defers to the pricing page; the FAQ says "GitHub Pro now has a reduced monthly price of $4" (an older, undated FAQ statement) | https://github.com/pricing ; https://docs.github.com/en/get-started/learning-about-github/githubs-plans ; https://docs.github.com/en/get-started/learning-about-github/faq-about-changes-to-githubs-plans | **UNVERIFIED** (about $4/month per the FAQ). Owner confirms the price and tax at checkout before any spending decision |
| Branch protection on PRIVATE repo, personal account | Needs a paid plan: "Protected branches are available in public repositories with GitHub Free ... also available in public and private repositories with GitHub Pro, GitHub Team, GitHub Enterprise Cloud..." | https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches | VERIFIED |
| Rulesets on PRIVATE repo | Same: public with Free; private needs Pro, Team or Enterprise Cloud | https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets | VERIFIED |
| Branch protection while the repo stays PUBLIC | Available on GitHub Free (public repos) | same | VERIFIED. So the governance model below can be applied NOW at no cost on the public repo; Pro is needed only if the repo is later made private |
| Pro features in private repos | Required and multiple reviewers, protected branches, code owners | githubs-plans doc | VERIFIED |
| Downgrade effect | Downgrading to Free removes required reviewers, protected branches, code owners etc. in private repos | FAQ above | VERIFIED |

## 2. Sole-owner governance model (to apply on `main`)

| Rule | Setting | Note |
| --- | --- | --- |
| PR-only changes to `main` | Require a pull request before merging | Direct pushes blocked |
| Required CI check | Status check named **Test, typecheck, lint and build** (job `verify` in `.github/workflows/ci.yml`, workflow `CI`, triggered on `pull_request`) | The check name must have run once on a PR before it can be selected |
| Required approvals | **0** | A sole owner cannot approve their own PR; GitHub does not let an author approve their own PR (not re-verified today), so requiring 1 would deadlock. Independent engineering review is recorded in the PR description or review comment, not as a GitHub approval |
| Force push | Blocked (default for protected branches) | |
| Branch deletion | Blocked (default) | |
| Admin bypass | By default restrictions do not apply to administrators; enabling "Do not allow bypassing the above settings" applies them to the owner too | Owner decision: with bypass off the owner cannot emergency-push; with it on the owner can bypass. Recommended: bypass OFF (rule applies to owner) once CI is stable, since production deploys from `main` |
| CODEOWNERS | Not created. Proposal in `docs/seo/governance-codeowners-proposal.md`; its "no self-approval" control conflicts with a sole owner and needs a second named reviewer or a different control | Owner decision |
| Branch protection for the 'publish' branches | Not required | |

Production risk link: because Vercel builds production from `main` (`hosting-and-dns.md` section 2), these rules are the only gate before a production deployment. Set them BEFORE the PR #13 merge. Note a protected `main` also blocks a history rewrite of `main` unless force-push is temporarily allowed (see section 4).

## 3. If the owner later makes the repository private (NOT done, NOT recommended by this lane)

| Area | Effect | Source / status |
| --- | --- | --- |
| Vercel integration | Works with Pro or Hobby for a PERSONAL GitHub account: the "commit author must be a team member" rule "only applies to commit authors on GitHub organizations ... It does not apply to collaborators on personal Git accounts". On a Pro team, a private-repo commit author with a linked Vercel account can be auto-added as a $20/month seat when Auto Approval is on (set Manual Approval). Hobby cannot deploy from a private repo in a GitHub ORGANIZATION; this one is personal | https://vercel.com/docs/git (last_updated 2026-09-18); VERIFIED |
| GitHub Actions minutes | Private repos draw from included compute on all plans: Free $12/month, Pro $18/month (about 2,000 and 3,000 two-core Linux minutes at $0.006/min; the conversion is arithmetic, not a stated figure). Public repos: standard hosted runners are free. Without a payment method usage is blocked when included compute is used. CI run #20 took 1m27s; at 2 billed minutes per run (per-minute rounding assumed, UNVERIFIED) 2,000 minutes is about 1,000 runs a month, not a constraint. | https://docs.github.com/en/billing/managing-billing-for-your-products/managing-billing-for-github-actions/about-billing-for-github-actions |
| PR #13 continuity | The page read says nothing about open pull requests. Whether an open PR survives a visibility change unchanged is UNVERIFIED; stars and watchers are erased; existing public forks stay public and are detached. Do not change visibility while PR #13 is open | https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility |
| Preview comments / CI | CI is unaffected except for minutes; Vercel's GitHub App keeps access | inference, UNVERIFIED |

## 4. Staff-asset exposure (what privacy does and does not do)

- Public history still holds the old blobs (`main`, earlier branches). The clean branch withholds 66 files; its hash manifest is `docs/assets/WITHHELD-MANIFEST.sha256`.
- Making the repository private stops NEW public access to the blobs. It does not revoke copies already downloaded, forks, or caches. GitHub's own page: rewriting history alone is not enough because data persists in other clones, forks, and cached views reachable by SHA-1; you cannot remove data from other users' clones; "The commit will continue to be accessible" in forks; Support can be asked "to permanently remove cached views and references to the sensitive data in pull requests", and will assist only where the risk cannot be mitigated by rotating credentials (https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository). Whether privatising revokes existing copies: the page does not say; treat as NO.
- Staff photographs cannot be "rotated" like a credential. The case for Support therefore rests on personal-data privacy; GitHub may decline (UNVERIFIED outcome).
- A history rewrite of the default branch is a separate, owner-authorised operation that needs force-push on a protected branch and invalidates every clone. It is not part of this lane.

## 5. DRAFT escalation message to GitHub Support (NOT SENT; owner reviews, owner sends)

Submit via the GitHub Support contact form while signed in as the account owner. Fill the placeholders. Include only SHAs and paths, never the images.

> Subject: Request to remove cached views and PR references for personal images (staff portraits) in a repository
>
> Hello GitHub Support,
>
> I own the repository `<owner>/<repository>` (`<URL>`). Between `<date>` and `<date>`, commits in this repository contained photographs of named staff members of our company and a company profile PDF. These files were committed in error and should not have been public. We have published a clean branch without these files, but the old commits remain reachable in the repository history, in forks, and through cached views.
>
> We are asking for the following:
> 1. Removal of cached views and of references to the affected commits and blobs (listed below) so they are no longer reachable by commit URL or by SHA-1 from `<owner>/<repository>`, including in pull requests `<list PR numbers, if any>`.
> 2. Guidance and assistance regarding forks of the repository: `<list of known forks, or "we do not know of any">`.
> 3. Confirmation of whether you can run garbage collection on the repository after we remove the references, or whether you recommend we delete and recreate it.
>
> Affected commit SHAs: `<list>`. Affected paths: `<list of paths; hashes are in docs/assets/WITHHELD-MANIFEST.sha256>`.
>
> This is a personal-data privacy matter, not a credential leak: the images show identifiable people who have not consented to public hosting. No secrets are involved, so rotation is not applicable. We have not yet changed the repository's visibility. We have `<not yet / already>` rewritten history. We understand that copies in other users' clones cannot be removed.
>
> Please tell us what further information you need.
>
> Regards, `<owner name, account, contact email>`

Before sending, the owner decides: privatise first or not; whether to rewrite history; the list of SHAs and paths (an engineer can produce it from the manifest without opening the images). Management's decision on the two PDFs (questionnaire A11) is separate.

## 6. What this document does not do

Does not change repository visibility, does not enable protection, does not buy Pro, does not contact GitHub. Status: price UNVERIFIED; plan requirements VERIFIED; setting changes BLOCKED on the owner.
