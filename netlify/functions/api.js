import ServerlessHttp from "serverless-http";
import express, { Router } from "express";
import { isAuthorized } from "@tinacms/auth";
import { createMediaHandler } from "next-tinacms-cloudinary/dist/handlers";

const app = express();
const router = Router();

// This site's Tina Cloud app id. Since @tinacms/auth 1.1.4 the caller's token is
// validated against it on the server instead of trusting a client id sent by the browser.
const tinaClientId = process.env.NEXT_PUBLIC_TINA_CLIENT_ID;

/**
 * Decides whether a media request (list / upload / delete) may proceed.
 *
 * `isAuthorized(req, expectedClientID)` resolves to a TinaCloudUser
 * ({ verified, enabled, role, ... }) for a valid token, and to `undefined` when the
 * token or the client id is missing or invalid. It can also throw on network errors.
 *
 * @param {import("express").Request} req
 * @returns {Promise<boolean>}
 */
async function isMediaRequestAuthorized(req) {
	// Set only by the Netlify CLI (`netlify dev`), so it can never be true in production.
	if (process.env.NETLIFY_DEV === "true") {
		return true;
	}

	if (!tinaClientId) {
		console.error("NEXT_PUBLIC_TINA_CLIENT_ID is not available to the media function.");
		return false;
	}

	try {
		const user = await isAuthorized(req, tinaClientId);

		return Boolean(user && user.verified);
	} catch (e) {
		console.error(e);
		return false;
	}
}

const mediaHandler = createMediaHandler({
	cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
	api_key: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
	api_secret: process.env.CLOUDINARY_API_SECRET,
	authorized: (req) => isMediaRequestAuthorized(req),
});

router.get("/cloudinary/media", mediaHandler);
router.post("/cloudinary/media", mediaHandler);
router.delete("/cloudinary/media/:media", (req, res) => {
	req.query.media = req.params.media;
	return mediaHandler(req, res);
});

app.use("/api/", router);
app.use("/.netlify/functions/api/", router);

export const handler = ServerlessHttp(app);
