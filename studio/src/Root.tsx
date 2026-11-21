import React from 'react';
import {Composition, continueRender, delayRender, staticFile} from 'remotion';
import {HoursProblem, HOURS_DURATION} from './hours/HoursProblem';

// Load the guide's typefaces before any frame is captured.
const fontHandle = delayRender('Loading fonts');
const faces: [string, string, string][] = [
  ['Prata', 'fonts/prata.woff2', '400'],
  ['Raleway', 'fonts/raleway-200.woff2', '200'],
  ['Raleway', 'fonts/raleway-300.woff2', '300'],
  ['Raleway', 'fonts/raleway-500.woff2', '500'],
  ['Raleway', 'fonts/raleway-600.woff2', '600'],
];
Promise.all(
  faces.map(([family, file, weight]) => new FontFace(family, `url(${staticFile(file)}) format('woff2')`, {weight}).load()),
)
  .then((loaded) => {
    loaded.forEach((ff) => document.fonts.add(ff));
    continueRender(fontHandle);
  })
  .catch((e) => {
    console.error(e);
    continueRender(fontHandle);
  });

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="HoursProblem" component={HoursProblem} durationInFrames={HOURS_DURATION} fps={30} width={1080} height={1920} />
  </>
);
