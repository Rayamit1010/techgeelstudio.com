"use client";
import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { blogCoverFallback, blogCoverSource } from "@/lib/blog-cover";

type Props = Omit<ImageProps, "src" | "unoptimized" | "onError"> & {
  post: Parameters<typeof blogCoverSource>[0];
};

export default function BlogCover({ post, ...props }: Props) {
  const src = blogCoverSource(post);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  return <Image
    {...props}
    src={failedSrc === src ? blogCoverFallback(post) : src}
    unoptimized
    onError={() => { if (src !== blogCoverFallback(post)) setFailedSrc(src); }}
  />;
}
