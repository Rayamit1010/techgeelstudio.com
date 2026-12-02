# Mailbox recovery in the live workspace

The live `/dashboard/mailbox/` workspace moves a selected message to the provider's Trash folder. Open Trash, select the moved message, and choose **Restore to Inbox** to recover it. Use **Move to…** to choose another existing folder instead.

The existing DELETE message endpoint now returns a recoverable Trash move and its provider-relative destination. It does not permanently delete mail. Requests against a message already in Trash fail with an explanation; there is no Empty Trash operation.

Trash must be a unique selectable folder whose final path component is `Trash`, `Deleted`, `Deleted Items` or `Deleted Messages` (case insensitive). Missing or ambiguous Trash fails without moving mail; the user can explicitly choose another existing recovery folder. Folder operations retain provider wire paths rather than display labels. Nonselectable folders are omitted.

Moves use the selected UID with `CP_UID`, then leave the source marked deleted. The application never runs a folder-wide expunge and never closes the connection with `CL_EXPUNGE`. Source listings and searches exclude deleted entries, and deleted source UIDs cannot be moved again. The copied message receives a new UID in its destination; restore uses that destination UID.

On an unconfirmed move, check both source and destination before retrying. The application does not automatically retry an uncertain operation. Mail providers and other mail clients can still apply their own Trash retention or expunge policies; this change does not extend provider retention or recover messages already permanently deleted.

Account/folder changes clear the reader and discard obsolete list, folder and message responses. Mutation buttons remain disabled while reading, and account/folder navigation is locked while a move is pending. A successful move refreshes the source; a failed move retains the message and displays the error.

Automated coverage uses MIME-free callback fixtures, mocked mailbox services and real frontend callbacks/API code with fake HTTP responses. Live verification should reuse only the existing diagnostic email: move it to Trash, open it there, restore it to Inbox, and read it again. Do not use customer correspondence or permanently delete mail for this check.

This is a focused improvement to the deployed `MailAccount` workspace. It does not merge PR #23's separate account/draft schema, attachment downloads, signed UIDVALIDITY-bound references, owner scoping or reviewed-send workflow. Those require a separate integration review. The existing staff-versus-client authorization policy is unchanged.
