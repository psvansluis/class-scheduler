---
id: 015
title: facetting in timetable grid
status: open # open | in-progress | closed
priority: medium # low | medium | high
assignee:
labels: []
created: 2026-12-24
---

# 015 - facetting in timetable grid

## Description

Currently, a single big schedule grid is produced when viewing the schedule. All rooms, teachers, and courses (and cohorts after implementation) are displayed in this grid.

Teachers and cohorts would want to view their own schedule only. Janitors and building administrators want to know per-room when it is used and what for.

This ticket implements `facet_wrap`-style facetting in the schedule viewer: the already-computed schedule result is split into one grid per entity of a single chosen dimension. This is a pure view concern — the Prolog solver runs once globally over all constraints; no re-solving or additional constraints are involved. Each facet is a projection of the same result rows.

## Decisions

- One facet dimension at a time (`facet_wrap`, not `facet_grid`): none (current single grid), teacher, room, or cohort (once implemented). Course facetting is intentionally excluded — it does not make sense domain-wise.
- Facet-all: all entity grids are shown at once, not one entity at a time.
- Default selection is no facet; a missing URL param also defaults to no facet.
- Every facetted grid shows all days and periods, for comparability between grids.
- Each facetted grid gets a full-grid background tint in the entity's theme colour (existing slug-based theming) plus the entity's name. Inner class cards keep their own course colours and pills; the tint adds another nesting level.
- Facets are collapsible.
- Classes without a room (`room === null`) are excluded when facetting by room, with a note explaining this. The room facet option is disabled when no scheduled class has a room.
- No empty grids: entities without scheduled classes get no grid; they are listed by name at the bottom (useful for debugging).
- The facet selector is hidden when there is no grid (e.g. an unsatisfiable schedule) — there is no point in having it.
- The facet selection is stored in the URL query state, so faceted views are shareable and bookmarkable.

## Dependencies

- 008 (rooms) and 012 (timetable grid): closed — no action needed.
- 009 (cohorts): only needed for the cohort facet option. If 009 is picked up after this ticket, facetting by cohort becomes an acceptance criterion here (see note in 009).
- 002 (minify the URL slug): not applicable. The facet selection is view state, not content state, and small enough to keep as-is; it is exempt from URL minification.

## Related

- 014 - PDF export: this ticket is a prerequisite. Facetting produces exactly the per-entity grids (one per teacher/room/cohort) that the PDF export needs as its pages.

## Acceptance Criteria

- [ ] View Schedule contains a facet dimension selector: none, teacher, room, and cohort (if implemented already); the selector is hidden when there is no grid
- [ ] The facet selection is reflected in the URL query state; with no param it defaults to no facet
- [ ] When facetting by a dimension, the schedule result is shown as one grid per entity of that dimension, each grid containing all days and periods
- [ ] Each facetted grid has a full-grid background tint and the name of the entity it is facetted by
- [ ] Facets can be collapsed and expanded
- [ ] When facetting by room, classes without a room are excluded and a note says so; the room option is disabled when no class has a room
- [ ] No empty grids are rendered for entities without scheduled classes; they are listed by name at the bottom
- [ ] An E2E test starts from a populated URL state (skipping form/constraint setup) and selects its way through the facets
