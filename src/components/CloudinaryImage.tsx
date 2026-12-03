"use client";

import Image, { ImageProps } from "next/image";
import { cloudinaryLoader } from "@/utils/cloudinary";

// A loader is a function, so it can only be handed to next/image from a client component.
export const CloudinaryImage = ({ alt, ...props }: ImageProps) => (
	<Image alt={alt} {...props} loader={cloudinaryLoader} />
);
