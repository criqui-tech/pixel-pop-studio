// Una vuelta de cámara suave. La corrección se calcula en la web sobre el mismo fotograma.
import React from 'react';
import { Composition, Sequence, registerRoot } from 'remotion';
import { Edit } from './src/Edit';

function Color({ scene }) {
  return (
    <>
      {['zoom-soft', 'zoom-out'].map((effect, index) => (
        <Sequence key={effect} from={index * 50} durationInFrames={50}>
          <Edit
            video={scene + '.mp4'}
            layers={[{ effect, zoom: 1.15, from: 0, to: 2.5 }]}
            style={{}}
            duration={50}
            fps={20}
            width={540}
            height={810}
            sound={false}
          />
        </Sequence>
      ))}
    </>
  );
}
registerRoot(() => (
  <>
    {['voz', 'skate', 'noche'].map((scene) => (
      <Composition key={scene} id={scene} component={Color} width={1080} height={1620}
        fps={20} durationInFrames={100} defaultProps={{ scene }} />
    ))}
  </>
));
