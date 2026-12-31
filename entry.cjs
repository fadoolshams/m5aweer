// CommonJS entry point.
// The hosting Node runner loads the entry file with require(), which cannot load an
// ES module, and the app (apps/web/server.ts) is an ES module. This shim hands the
// real entry to the dynamic loader instead.
import('./apps/web/server.ts').catch(error => {
	console.error('[entry] failed to start:', error);
	process.exit(1);
});
