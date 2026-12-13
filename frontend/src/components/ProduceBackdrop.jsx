import { useLocation } from "react-router-dom";
import ProduceArt from "./ProduceArt";

const ITEMS = ["sukuma","ndizi","embe","maize","tomato","avocado","beans","sukuma","ndizi","embe","maize","tomato","avocado","beans","sukuma","ndizi","embe","maize","tomato","avocado","beans","sukuma","ndizi","embe"];

export default function ProduceBackdrop() {
  const { pathname } = useLocation();
  if (pathname !== "/") return null;
  return (
    <div className="home-bg-art" aria-hidden="true">
      {ITEMS.map((item, i) => <ProduceArt key={i} name={item} size={46} />)}
    </div>
  );
}
