import { publishDockerRelease } from './docker-publish-lib.mjs';

const IMAGE = 'mikuxice/fluxbt';

publishDockerRelease({
  image: IMAGE,
});
