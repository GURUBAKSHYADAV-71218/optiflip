import { useEffect, useState } from 'react';
import { loadScenePhoto } from '../utils/scenePhotos';
import { renderScene } from '../utils/scenes';

export interface SceneCanvas {
  canvas: HTMLCanvasElement | null;
  /** True when the canvas is a real photograph rather than a generated drawing. */
  isPhoto: boolean;
}

/** A scene as a canvas: the generated version at once, replaced by the real photograph when one is available. */
export function useSceneCanvas(id: string | undefined): SceneCanvas {
  const [state, setState] = useState<SceneCanvas>({ canvas: null, isPhoto: false });
  useEffect(() => {
    if (!id) {
      setState({ canvas: null, isPhoto: false });
      return;
    }
    let live = true;
    setState({ canvas: renderScene(id), isPhoto: false });
    loadScenePhoto(id).then((photo) => {
      if (live && photo) setState({ canvas: photo, isPhoto: true });
    });
    return () => {
      live = false;
    };
  }, [id]);
  return state;
}
