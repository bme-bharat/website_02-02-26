import React from 'react';
import Image from 'next/image';

const alphabetColors = {
    'A': '#075cab',
    'B': '#083763',
    'C': '#115f6d',
    'D': '#495eb8',
    'E': '#124436',
    'F': '#2f3f08',
    'G': '#055a2c',
    'H': '#150a6d',
    'I': '#0e5a67',
    'J': '#730e4c',
    'K': '#422b71',
    'L': '#7a1433',
    'M': '#7a551d',
    'N': '#075cab',
    'O': '#083763',
    'P': '#115f6d',
    'Q': '#495eb8',
    'R': '#124436',
    'S': '#2f3f08',
    'T': '#055a2c',
    'U': '#150a6d',
    'V': '#0e5a67',
    'W': '#730e4c',
    'X': '#422b71',
    'Y': '#7a1433',
    'Z': '#7a551d'
};

const UserProfileImage = ({
    name = '',
    size = 48,
    textColor = '#075cab',
    backgroundColor = 'transparent',
    fontSize = 20,
    className = '',
    imageUrl = null,
    fileKey = null,
    list = false
}) => {
    const getInitials = (name) => {
        if (!name) return '';
        const names = name.trim().split(' ');
        let initials = names[0].charAt(0).toUpperCase();
        return initials;
    };

    const generateBackgroundColor = (name) => {
        if (!name) return backgroundColor;
        const firstChar = name.trim().charAt(0).toUpperCase();
        return alphabetColors[firstChar] || backgroundColor;
    };

    const initials = getInitials(name);
    const bgColor = generateBackgroundColor(name);
    const hasImage = fileKey;
    const finalImageUrl = imageUrl || '/assets/images/bg-white.jpeg';

    return (
        <div
            className={`rounded-full flex items-center justify-center font-medium overflow-hidden mb-2 ${className}`}
            style={{
                width: list ? "100%" : size,
                height: size,
                backgroundColor: hasImage ? 'transparent' : '#e7f0fa',
                color: textColor,
                fontSize: fontSize,
            }}
            aria-label={name || 'Avatar'}
        >
            {hasImage ? (
                <Image
                    src={finalImageUrl}
                    alt={name || 'Avatar'}
                    width={size}
                    height={size}
                    className="w-full h-full object-contain rounded-none"
                    onError={(e) => {
                        e.currentTarget.style.display = 'none';
                    }}
                />
            ) : (
                initials
            )}
        </div>
    );
};

export default UserProfileImage;
