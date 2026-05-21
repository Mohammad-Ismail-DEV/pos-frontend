import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

const useRouterScroll = () => {
  const location = useLocation();
  const [displayLocation, setDisplayLocation] = useState(location);
  const oldIdx = useRef(0);
  const scroll = useRef({});
  const scrollElement = document.scrollingElement;

  useEffect(() => {
    const currentIdx = window.history.state?.idx || 0;
    const { pathname: oldPathname } = displayLocation;
    const scrollTop = scrollElement.scrollTop;

    if (oldIdx.current <= currentIdx) {
      scroll.current[oldPathname] = scrollTop;
    }

    setDisplayLocation(location);
  }, [displayLocation, location, scrollElement]);

  useEffect(() => {
    const currentIdx = window.history.state?.idx || 0;
    if (location.hash) {
      const lastHash = location.hash.slice(1);
      document.querySelector(`#${lastHash}`).scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    } else if (oldIdx.current <= currentIdx) {
      scrollElement.scrollTop = 0;
    } else {
      const { pathname } = location;

      scrollElement.scrollTop = scroll.current?.[pathname] || 0;
    }
    oldIdx.current = currentIdx;
  }, [location, displayLocation, scrollElement]);

  return displayLocation;
};

export default useRouterScroll;
