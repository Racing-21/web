import type { ImageLoaderProps } from "next/image";

// Delivery URLs look like https://res.cloudinary.com/<cloud>/image/upload/<version>/<public id>
const CLOUDINARY_UPLOAD_URL = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/;

export const isCloudinaryUrl = (src: string): boolean => CLOUDINARY_UPLOAD_URL.test(src);

/**
 * next/image loader that lets Cloudinary resize and encode the image itself,
 * instead of sending the original through the host's image optimizer.
 */
export const cloudinaryLoader = ({ src, width, quality }: ImageLoaderProps): string => {
	const match = CLOUDINARY_UPLOAD_URL.exec(src);

	if (!match) {
		return src;
	}

	const [, uploadPrefix, publicPath] = match;

	return `${uploadPrefix}f_auto,q_${quality ?? "auto"},c_limit,w_${width}/${publicPath}`;
};
