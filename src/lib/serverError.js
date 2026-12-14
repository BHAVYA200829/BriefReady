/* Server errors come back in English. The known ones are mapped to
   dictionary keys so they follow the site language; anything unknown
   is shown as the server wrote it. */
const SERVER_ERRORS = {
  "That email address does not look right.": "err.emailBad",
  "Use at least 8 characters for the password.": "err.passwordShort",
  "An account with that email already exists.": "err.emailExists",
  "That email and password do not match.": "err.mismatch",
  "Too many attempts. Try again later.": "err.tooMany",
  "Origin not allowed.": "err.origin",
  "This link has expired.": "err.linkExpired",
  "This link is no longer active.": "err.linkInactive",
  "Not found.": "err.notFound",
  "Sign in to share a brief.": "err.signInShare",
  "Save the brief first.": "err.saveFirst",
  "Write something first.": "err.writeFirst",
  "Sign in to use your history.": "err.signInHistory",
  "Too many requests. Wait a minute.": "err.tooManyRequests"
};

export function serverError(t, msg) {
  if (!msg) return msg;
  const key = SERVER_ERRORS[msg];
  return key ? t(key) : msg;
}
