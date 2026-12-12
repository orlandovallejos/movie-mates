import { styleText } from 'util';

/**
 * Stops the build when a webpack config runs in the wrong environment, such as the development config
 * with NODE_ENV=production.
 *
 * @param {string} expectedEnv - The NODE_ENV the config is meant for, such as 'development'.
 * @returns {void} Nothing; it exits the process with code 2, after a red message, if NODE_ENV differs.
 * @example
 * checkNodeEnv('development'); // with NODE_ENV=production: prints the message and exits with code 2
 */
export default function checkNodeEnv(expectedEnv) {
  if (!expectedEnv) {
    throw new Error('"expectedEnv" not set');
  }

  if (process.env.NODE_ENV !== expectedEnv) {
    console.log(
      styleText(
        ['whiteBright', 'bgRed', 'bold'],
        `"process.env.NODE_ENV" must be "${expectedEnv}" to use this webpack config`
      )
    );
    process.exit(2);
  }
}
