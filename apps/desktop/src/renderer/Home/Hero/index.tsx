/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { MovieItem, imageHelper } from '@movie-mates/core';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
// Components
import Button from '../../common/Button';
// Styles
import HeroWrapper from './style';

type Props = {
  movie: MovieItem;
};
const Hero = (props: Props) => {
  const { movie } = props;

  return (
    <HeroWrapper
      style={{
        backgroundImage: `url(${imageHelper.getBackdropImage(
          movie.backdropPath
        )})`,
      }}
    >
      <div className="info">
        {/* <div>
          <span>2021</span>
          <span>Animation, Comedy, Family, Fantasy</span>
          <span>1h 35m</span>
        </div> */}
        <span className="title">{movie.title}</span>
        <div className="btn-wrapper">
          <Button variant="primary" className="btn-trailer">
            Trailer
          </Button>
          <Button variant="secondary">Watchlist</Button>
        </div>
      </div>
    </HeroWrapper>
  );
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default Hero;
