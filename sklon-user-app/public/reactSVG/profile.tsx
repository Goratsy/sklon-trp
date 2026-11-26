import * as React from 'react';

const ProfileIcon: React.FC<React.SVGProps<SVGElement>> = ({ className }) => (
  <svg
    className={className}
    height="26"
    viewBox="0 0 23 26"
    width="23"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M11.5 17.513c2.666 0 4.62-.008 6.117.061 1.55.072 2.268.221 2.605.363.111.047.057-.004.088.09.112.334.19.986.19 2.403 0 .83-.234 1.255-.487 1.533-.304.333-.841.671-1.737.943-1.866.567-4.341.588-6.776.588-2.533 0-4.955.075-6.824-.452-.876-.247-1.383-.568-1.67-.89-.243-.273-.506-.745-.506-1.722 0-1.528.079-2.23.195-2.588l.008-.023.012-.005c.33-.128 1.04-.252 2.618-.294 1.528-.041 3.471-.007 6.167-.007Z"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="5"
    ></path>
    <circle
      cx="11.5"
      cy="6.5"
      fill="currentColor"
      r="4"
      stroke="currentColor"
      strokeWidth="5"
    ></circle>
  </svg>
);

export default ProfileIcon;
