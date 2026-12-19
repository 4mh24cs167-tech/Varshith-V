import Drive from "./Drive";

const scenes = [
  {
    id: "uniconv",
    color: "#67f0ff",
    src: "/drive/uniconv.png",
    alt: "Varshith in a leather jacket and wristwatch leaning on a silver Porsche among streams of files.",
  },
  {
    id: "mrf-rd",
    color: "#ccfc6a",
    src: "/drive/mrf.png",
    alt: "Varshith in an ivory suit with a steel wristwatch leaning on a green Aston Martin in a robotics laboratory.",
  },
];
export default function Preview() {
  return <Drive scenes={scenes} />;
}
