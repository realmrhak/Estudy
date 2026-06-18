import { useEffect, useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * PageTransition — wraps page content with a subtle fade+slide on route change.
 * Uses CSS animation (no Framer Motion needed) and respects prefers-reduced-motion
 * (handled via the media query in index.css).
 *
 * <PageTransition><MyPage /></PageTransition>
 */
export default function PageTransition({ children }) {
  const location = useLocation();
  const [visible, setVisible] = useState(children);
  const prevKey = useRef(location.key);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (location.key !== prevKey.current) {
      prevKey.current = location.key;
      // Force re-trigger of the CSS animation by toggling a key on the wrapper
      if (wrapperRef.current) {
        wrapperRef.current.classList.remove('page-enter');
        // Read reflow to restart the animation
        void wrapperRef.current.offsetWidth;
        wrapperRef.current.classList.add('page-enter');
      }
    }
    setVisible(children);
  }, [location.key, children]);

  return (
    <div ref={wrapperRef} className="page-enter">
      {visible}
    </div>
  );
}
