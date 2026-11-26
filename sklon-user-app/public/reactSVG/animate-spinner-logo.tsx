import { FC, SVGProps } from 'react';

const AnimateSpinnerLogo: FC<SVGProps<SVGElement>> = ({ className }) => (
  <svg
    className={className}
    fill="none"
    height="27"
    viewBox="0 0 29 27"
    width="29"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <style>
        {`
        @keyframes draw-stroke {
          0% {
            stroke-dashoffset: 83;
            stroke-dasharray: 83;
          }
          50% {
            stroke-dashoffset: 0;
            stroke-dasharray: 83;
          }
          100% {
            stroke-dashoffset: 83;
            stroke-dasharray: 83;
          }
        }

        @keyframes draw-stroke-reverse {
          0% {
            stroke-dashoffset: 83;
            stroke-dasharray: 83;
          }
          50% {
            stroke-dashoffset: 0;
            stroke-dasharray: 83;
          }
          100% {
            stroke-dashoffset: 83;
            stroke-dasharray: 83;
          }
        }

        .svg-elem-1 {
          stroke-dasharray: 83;
          stroke-dashoffset: 83;
          animation: draw-stroke 2s ease-in-out infinite;
        }

        .svg-elem-2 {
          stroke-dasharray: 83;
          stroke-dashoffset: 83;
          animation: draw-stroke-reverse 2s ease-in-out infinite;
          animation-delay: 0.3s;
        }
        `}
      </style>
    </defs>
    <path
      className="svg-elem-1"
      d="M14.38 2.58c1.464 0 2.842.735 3.667 1.945a4.51 4.51 0 0 1 .19 4.789l-.115.199a4.86 4.86 0 0 1-4.204 2.427h-2.384a6.24 6.24 0 0 0-3.376.992c-3.819 2.457-3.819 8.04 0 10.496a6.24 6.24 0 0 0 3.376.992h2.846"
      stroke="#FF6000"
      strokeWidth="3.9"
    />
    <path
      className="svg-elem-2"
      d="M14.38 24.42h2.76a6.24 6.24 0 0 0 3.435-1.031c3.74-2.466 3.74-7.952 0-10.418a6.24 6.24 0 0 0-3.435-1.03h-2.318a4.86 4.86 0 0 1-4.226-2.462l-.113-.2a4.49 4.49 0 0 1 .178-4.712 4.48 4.48 0 0 1 3.721-1.987"
      stroke="#3721DD"
      strokeWidth="3.9"
    />
  </svg>
);

export default AnimateSpinnerLogo;
