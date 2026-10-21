/**
 * Formats raw Firebase Auth error objects or error codes into clean, user-friendly messages.
 * 
 * @param {Error|object|string} error 
 * @returns {string} User friendly error message
 */
export function getFirebaseErrorMessage(error) {
  if (!error) return "An unexpected error occurred. Please try again.";

  const code = typeof error === "string" 
    ? error 
    : (error.code || error.message || "");

  switch (code) {
    case "auth/operation-not-allowed":
      return "Email/password authentication is disabled. Enable Email/Password in Firebase Authentication.";

    case "auth/email-already-in-use":
      return "An account with this email already exists. Please sign in.";

    case "auth/invalid-email":
      return "Please enter a valid email address.";

    case "auth/weak-password":
      return "Password must be at least 6 characters.";

    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "Incorrect email or password.";

    default:
      if (typeof error === "string") return error;
      if (error.message && !error.message.includes("Firebase:")) {
        return error.message;
      }
      return "Authentication failed. Please verify your information and try again.";
  }
}
