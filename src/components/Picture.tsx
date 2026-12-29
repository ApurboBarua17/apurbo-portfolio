import { useState } from 'react';

interface Props extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  /** Classes for the frame around the image. */
  frame?: string;
}

/** An image in a frame. It fades in once it has loaded. */
export function Picture({ frame = '', className = '', ...img }: Props) {
  const [loaded, setLoaded] = useState(false);
  return (
    <span className={`picture ${frame}`}>
      <img
        {...img}
        decoding="async"
        className={`${className} ${loaded ? '' : 'opacity-0'}`}
        ref={(el) => {
          if (el?.complete) setLoaded(true);
        }}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
      />
    </span>
  );
}
