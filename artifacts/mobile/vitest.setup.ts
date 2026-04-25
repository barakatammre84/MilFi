// react-test-renderer requires this flag to enable act(...) support.
// Without it, React 19 logs noisy "not configured to support act(...)" warnings
// even though the test renderer is operating correctly.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;
