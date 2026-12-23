# Iteration Log

## 2026-12-23 autonomous iteration (author authorized)

- v0.20.0 (#113/PR #114) posts grouped into tech/life/vehicle folders,
  recursive glob, slugs unchanged; fixed latent `slug is not defined`.
- v0.21.0 (#115/PR #116) components split into layout/post/common.
- v0.22.0 (#117/PR #118) custom FilterSelect dropdown for home filters.
- v0.23.0 (#119/PR #120) moment reply button restored, rose label
  overlap, mobile lang wrap, cover fallback, music queue dark glass.
- v0.24.0 (#121/PR #122) designed 404, AI news subtitle sources updated.
- v0.24.1 (#123) this log; hot subtitle copy fix.

Verification: each batch `npm run build` + headless-Chrome screenshots
(15 routes desktop, plus mobile/English/dark/search/404), no console
errors observed. External APIs (weather/IP/music/guestbook) not fully
exercisable headless; checked rendering only.
