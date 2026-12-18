# Quality checks

## Verified

- TypeScript and Vite production build succeed.
- Automated tests cover catalog relationships and local artwork, newest-first sorting, backup validation, IndexedDB persistence and stale-write protection.
- In the local browser preview, an overall rating survived reload. Completing a review advanced to the next unreviewed collection.
- The reading desk was inspected at a 390 × 844 viewport.

## Remaining checks

- Test on a physical iPhone running Safari, including installation to the Home Screen, offline reopening after service-worker installation, and browser storage eviction behavior.
- Verify the deployed project URL after publication. Local preview cannot establish that GitHub Pages has deployed successfully.
- Verify edition-level cover matches and expand critical-reception research where the validation report flags gaps.
