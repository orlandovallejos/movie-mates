/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { fireEvent, render } from '@testing-library/react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import Avatar from './index';

describe('<Avatar />', () => {
  it('should show the letter when the photo does not load', () => {
    const { container } = render(<Avatar name="Sam" photo="/sam.jpg" />);
    const photo = container.querySelector('img') as HTMLImageElement;
    expect(container).toHaveTextContent(/^$/);
    fireEvent.error(photo);
    expect(container).toHaveTextContent('S');
    expect(container.querySelector('img')).not.toBeInTheDocument();
  });
});
