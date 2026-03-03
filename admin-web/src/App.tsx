import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import RouterIndex from './routes';

export default function App() {
  return (
    <BrowserRouter>
      <RouterIndex />
    </BrowserRouter>
  );
}