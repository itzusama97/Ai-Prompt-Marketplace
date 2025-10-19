// Global submission tracker to prevent duplicate API calls
class SubmissionTracker {
  constructor() {
    this.activeSubmissions = new Set();
  }

  // Check if a submission is already in progress
  isSubmitting(submissionId) {
    return this.activeSubmissions.has(submissionId);
  }

  // Mark a submission as started
  startSubmission(submissionId) {
    this.activeSubmissions.add(submissionId);
    console.log('Started submission:', submissionId);
  }

  // Mark a submission as completed
  endSubmission(submissionId) {
    this.activeSubmissions.delete(submissionId);
    console.log('Ended submission:', submissionId);
  }

  // Generate a unique submission ID
  generateSubmissionId() {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }

  // Clear all submissions (for cleanup)
  clearAll() {
    this.activeSubmissions.clear();
  }
}

// Create a singleton instance
const submissionTracker = new SubmissionTracker();

export default submissionTracker;

