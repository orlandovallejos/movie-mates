/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { imageHelper } from '@movie-mates/core';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
// Components
import Layout from './Layout';
// Styles. Tailwind sits in cascade layers, so these older unlayered styles win wherever both apply (#239)
import './tailwind.global.css';
import './App.global.css';
// The font, from the app's own files instead of Google Fonts (#238). By its file, so Jest's CSS mock matches.
import '@fontsource-variable/league-spartan/index.css';
// Api
import moviesApi from '../api/Movies';

/**
 * The app's root: asks TMDB for its image settings first, then shows the app. Until they arrive it
 * renders nothing, because every poster needs the image base URL.
 *
 * @returns Nothing while the settings load, then the app's frame and its current screen.
 * @example
 * <App /> // in index.tsx, the whole app
 */
const App = () => {
  const [isDone, setDone] = React.useState<boolean>(false);
  React.useEffect(() => {
    async function getConfiguration() {
      const data = await moviesApi.getConfiguration();
      imageHelper.setBaseURL({
        url: data.images.secure_base_url,
      });

      setDone(true);
    }
    getConfiguration();
  }, []);

  if (!isDone) {
    return null;
  }
  return <Layout />;
};

export default App;
