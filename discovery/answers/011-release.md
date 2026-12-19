# Answer 11: Release and rollout

**Question.** How should Time entries be released? Is this right: the two features ship in order, Record a time entry first and Review entries second, as one application in a Docker image, checked in a preview with the mock sign-in provider and then staging with Microsoft Entra ID?

**Answer.** Yes. Build and test in GitHub Actions, ship one Docker image, verify in a preview with the mock provider, then staging with the real provider. No data migration, since there is no earlier system.

**Answered by.** the autopilot policy (no person read it)

## Facts

- release.order: record a time entry, then review entries
- release.package: one Docker image
- release.environments: preview with mock sign-in, then staging
- release.migration: none
