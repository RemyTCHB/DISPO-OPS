# Manager Guide

Everything in the User Guide, plus what Managers, Carlos and Systems look after.

## Who Can Do What

- Everyone signed in with a @totalchb.com account can do everything on a deal, as before (including closing, cancelling and reopening it). Every change is in the deal's Activity.
- **Managers** and **Admins** (from the Universal Team Hub) can refresh the team from the hub. Admins have a Manager's powers here.
- **Carlos** and **Systems** can edit the SOP. This is enforced by the database rules, not only hidden.

## The Team

Names, photos, roles and departments come from the Universal Team Hub. Whenever people are changed in the hub's Team Members, the hub tells DISPO OPS straight away; nothing refreshes on a timer. Only Remy sees when the team was last refreshed and by whom, and the **Refresh From Hub** button. Team Members shows the team as the hub does (Managers, Admins, each department; role, department, the departments each person sees and Dept View), read-only: add, remove or change people in the hub. Remy can **Sign In As** anyone; an Admin can Sign In As Team Leaders and Members. Deals keep storing first names (Carlos, Sarah, Remy and so on) because the alerts use them; the screen shows the hub's full names. Manage people in the hub, not here.

## Editing The SOP

1. Open **SOP Reference** (the menu under your photo) and click **Edit SOP**.
2. Pick the strategy. Rename phases and groups in their headers; add a phase, a group or a task with the **+** buttons.
3. For each task set the title, the default owner, the weight and its default subtasks (**+ Subtask**). Tick **Split weight equally across subtasks** to have each subtask on a deal (the default ones and any added later) count for an equal share of the task's weight, as a CSV SOW task does. **Make It A Path Choice** turns a task into a choice of paths, each with its own owner.
4. Drag the handles to reorder groups inside a phase, tasks inside a group and subtasks inside a task. The bin removes a task.
5. The badge shows the strategy's total. **Save SOP** stays off until every strategy totals exactly 100%.

Saving changes the SOP for deals deployed from then on. Deals already in the pipeline keep their own tasks. **+ Strategy** adds a new exit strategy; it then appears when deploying and in the filters.

## Removing A Deal

**Remove Asset From Pipeline** at the bottom of a deal asks for the deletion password and removes the deal for good. Prefer **Mark As Cancelled** when a deal falls through: it keeps the history.

## Alerts

- Alerts are sent by the server: new deals, completions (subtask, task, group, phase, whole deal), comments, drafts and links, Your Turn, hourly reminders, overdue due dates and the 10 AM briefing. Each person chooses theirs in Notification Settings.
- Closed and Cancelled deals send nothing. Reopening a deal turns its alerts back on.

## The Universal Team Hub Sync

DISPO OPS can send each deal to the hub as "DISPO - <address>" in Carlos's list, with the overall % and one subtask per phase. It is built but **switched off** until the owner decides what moves. Nothing comes back from the hub.

## If Something Goes Wrong

- **Not Saved**: someone's change could not reach the database (often the connection). Clicking the badge retries.
- Sign-in says the domain is not authorized: the website's address has to be added in Firebase Authentication, Authorized Domains.
- After an update, a hard reload (Ctrl+Shift+R) loads the new version.
