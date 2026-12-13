/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { MemoryRouter as Router, Routes, Route } from 'react-router-dom';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
// Components
import Home from '../Home';
import AppBar from '../common/AppBar';
import MovieView from '../MovieView';

/**
 * The app's frame: the title bar over a full-height content area, where the router shows each screen.
 *
 * @returns The app bar and the current screen.
 * @example
 * <Layout /> // in App, the whole app
 */
const Layout = () => (
  <>
    <AppBar />
    <div className="flex h-screen">
      <div className="flex-1 bg-background">
        <Router>
          <Routes>
            <Route path="/movie/:movieId" element={<MovieView />} />
            <Route path="/serie/:serieId" element={<MovieView />} />
            {/* Any other path shows the home screen, like the old "/" route did. */}
            <Route path="*" element={<Home />} />
          </Routes>
        </Router>
      </div>
    </div>
  </>
);

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default Layout;
