import ReactMarkdown from "react-markdown";
import { useTypewriter } from "react-simple-typewriter";
import remarkGfm from "remark-gfm";

interface Props {
  text: string;
  typeSpeed?: number;
}

const TypewriterMarkdown = ({ text, typeSpeed = 15 }: Props) => {
  const [typedText] = useTypewriter({
    words: [text],
    loop: 1,
    typeSpeed,
    deleteSpeed: 0,
    delaySpeed: 0,
  });

  return <ReactMarkdown remarkPlugins={[remarkGfm]}>{typedText}</ReactMarkdown>;
};

export default TypewriterMarkdown;
