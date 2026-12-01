function Feedback({ loading, error }) {
  if (loading) {
    return (
      <p className="feedback" role="status">
        Loading…
      </p>
    );
  }

  if (error) {
    return (
      <p className="feedback feedback-error" role="alert">
        {error}
      </p>
    );
  }

  return null;
}

export default Feedback;