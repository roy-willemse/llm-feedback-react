import { Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { Typewriter } from "react-simple-typewriter";

import { useAppSelector } from "../../store/hooks";

interface AnimatedTitleProps {
  title: string;
  variant?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  sx?: object;
  typingSpeed?: number;
}

const AnimatedTitle = ({
  title,
  variant = "h5",
  sx,
  typingSpeed = 15,
}: AnimatedTitleProps) => {
  const [shouldAnimate, setShouldAnimate] = useState(false);
  const conversationId = useAppSelector(
    (state) => state.chat.conversation.active?.id
  );
  const previousTitleRef = useRef(title);
  const previousConversationIdRef = useRef(conversationId);

  useEffect(() => {
    const titleChanged = previousTitleRef.current !== title;
    const conversationChanged =
      previousConversationIdRef.current !== conversationId;

    if (titleChanged && !conversationChanged) {
      setShouldAnimate(true);
    } else if (conversationChanged) {
      setShouldAnimate(false);
    }

    previousTitleRef.current = title;
    previousConversationIdRef.current = conversationId;
  }, [title, conversationId]);

  useEffect(() => {
    if (shouldAnimate) {
      const timeout = setTimeout(
        () => setShouldAnimate(false),
        title.length * typingSpeed + 100
      );
      return () => clearTimeout(timeout);
    }
    return undefined;
  }, [shouldAnimate, title, typingSpeed]);

  return (
    <Typography variant={variant} sx={{ ...sx, minHeight: "1.2em" }}>
      {shouldAnimate ? (
        <Typewriter
          words={[title]}
          cursor
          cursorStyle="|"
          typeSpeed={typingSpeed}
          deleteSpeed={0}
          delaySpeed={0}
        />
      ) : (
        title
      )}
    </Typography>
  );
};

export default AnimatedTitle;
