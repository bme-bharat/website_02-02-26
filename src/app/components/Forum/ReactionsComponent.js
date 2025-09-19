import { useState, useEffect, useRef } from 'react';
import apiClient from "@/app/utils/apiClient";
import { useRouter } from 'next/navigation';
import { formatDate } from '@/app/utils/formatDate';
import UserProfileImage from '../UI/UserProfileImage';
    const WhiteLikeEmoji = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="white" viewBox="0 0 24 24" className="w-6 h-6">
    <path d="M2 21h4V9H2v12zM23 10c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 2 7.59 8.59C7.21 8.95 7 9.45 7 10v9c0 1.1.9 2 2 2h7c.82 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-1.77l-.01-.01L23 10z"/>
  </svg>
);
const reactionConfig = [
  { 
    type: 'Like', 
    emoji: '👍', 
    color: 'text-[#0A66C2]', 
    bg: 'bg-[#E8F3FC]',   // soft blue background
    label: 'Like' 
  },
  { 
    type: 'Insightful', 
    emoji: '💡', 
    color: 'text-[#915907]', 
    bg: 'bg-[#FFF4E0]',  // warm amber background
    label: 'Insightful' 
  },
  { 
    type: 'Support', 
    emoji: '🤝', 
    color: 'text-[#3B7A57]', 
    bg: 'bg-[#E5F4EF]',  // soft green background
    label: 'Support' 
  },
  { 
    type: 'Funny', 
    emoji: '😂', 
    color: 'text-[#E68523]', 
    bg: 'bg-[#FFF2E5]',  // soft orange background
    label: 'Funny' 
  },
  { 
    type: 'Thanks', 
    emoji: '🙏', 
    color: 'text-[#A32952]', 
    bg: 'bg-[#FBE7EF]',  // soft rose background
    label: 'Thanks' 
  }
];



const getReactionConfig = (type) => reactionConfig.find(r => r.type === type);

export const ReactionsComponent = ({ forumId, userId, onUpdate }) => {
    const [reactions, setReactions] = useState({
        counts: {},
        total: 0,
        userReaction: null
    });

    const [showReactions, setShowReactions] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const containerRef = useRef(null);
    const timeoutRef = useRef(null);

    useEffect(() => {
        const fetchReactions = async () => {
            try {
                const res = await apiClient.post('/getForumReactionsCount', {
                    command: 'getForumReactionsCount',
                    forum_id: forumId,
                    user_id: userId
                });

                const data = {
                    counts: res.data.reactions || {},
                    total: Math.max(0, res.data.total_reactions || 0),
                    userReaction: res.data.user_reaction?.reaction_type || null
                };

                setReactions(data);
                if (onUpdate) onUpdate(data);
            } catch (error) {
                console.error("Error fetching reactions:", error);
            }
        };

        fetchReactions();
    }, [forumId, userId]);

    const handleReaction = async (reactionType) => {
        if (isProcessing) return;
        setIsProcessing(true);

        try {
            const isRemoving = reactions.userReaction === reactionType;

            setReactions(prev => {
                const newCounts = { ...prev.counts };
                const prevReaction = prev.userReaction;

                if (prevReaction && newCounts[prevReaction]) {
                    newCounts[prevReaction] = Math.max(0, newCounts[prevReaction] - 1);
                    if (newCounts[prevReaction] === 0) delete newCounts[prevReaction];
                }

                if (!isRemoving) {
                    newCounts[reactionType] = (newCounts[reactionType] || 0) + 1;
                }
                const total = Object.values(newCounts).reduce((acc, val) => acc + val, 0);

                const newData = {
                    counts: newCounts,
                    total,
                    userReaction: isRemoving ? null : reactionType
                };

                if (onUpdate) onUpdate(newData);
                return newData;
            });

            await apiClient.post('/addOrUpdateForumReaction', {
                command: 'addOrUpdateForumReaction',
                user_id: userId,
                forum_id: forumId,
                reaction_type: isRemoving ? 'None' : reactionType
            });

        } catch (error) {
            console.error("Error updating reaction:", error);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleMouseEnter = () => {
        clearTimeout(timeoutRef.current);
        setShowReactions(true);
    };

    const handleMouseLeave = () => {
        timeoutRef.current = setTimeout(() => {
            if (!containerRef.current?.matches(':hover')) {
                setShowReactions(false);
            }
        }, 300);
    };
 const WhiteLikeEmoji = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="black" viewBox="0 0 24 24" className="w-5 h-5">
    <path d="M2 21h4V9H2v12zM23 10c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 2 7.59 8.59C7.21 8.95 7 9.45 7 10v9c0 1.1.9 2 2 2h7c.82 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-1.77l-.01-.01L23 10z"/>
  </svg>
);


const ReactionIcon = ({ type, size = 'base', animate = false, showLabel = false, isHovered = false }) => {
    const config = getReactionConfig(type);

    const sizeClass = {
        sm: 'text-lg',
        base: 'text-xl',
        lg: 'text-2xl'
    }[size];

    return (
        <span
            className={`
                flex items-center gap-1 ${sizeClass} 
              px-3 py-1.5 rounded-full  dark:text-white transition-colors
                ${isHovered ? `${config?.color} ${config?.bg}` : 'text-gray-400'}
                ${animate ? 'hover:scale-125 transition-transform inline-block' : ''}
            `}
        >
            {config?.emoji || <WhiteLikeEmoji/>}
{showLabel && (
    <span className="text-sm font-900 text-black dark:text-white transition-colors">
        {config?.label || 'Like'}
    </span>
)}

        </span>
    );
};



    return (
        <div
            ref={containerRef}
            className="flex items-center gap-1 relative"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
         <button
    onClick={() => handleReaction(reactions.userReaction || 'Like')}
    disabled={isProcessing}
    className={`flex items-center gap-1 pr-2 rounded-full hover:bg-gray-100 dark:hover:bg-black dark:text-white transition-colors ${
        isProcessing ? 'opacity-50 cursor-not-allowed' : ''
    }`}
>
    <div className="flex items-center justify-center min-w-[80px]">
        <ReactionIcon type={reactions.userReaction} size="base" showLabel={true} />
    </div>
</button>


{showReactions && (
    <div
        className="absolute bottom-12 -left-4 mb-2 bg-white dark:bg-black shadow-lg rounded-full px-3 py-1 flex gap-1 border border-gray-200 z-10"
    >
      {reactionConfig.map(({ type, label, bg, color }) => (
    <button
        key={type}
        onClick={() => {
            handleReaction(type);
            setShowReactions(false);
        }}
        className="p-1 group relative"
        title={label}
        disabled={isProcessing}
    >
        {/* Hover background behind the emoji */}
        <span
            className={`absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none ${bg}`}
        ></span>

        {/* Emoji stays on top */}
        <span className={`relative z-10 flex items-center justify-center`}>
            <ReactionIcon
                type={type}
                size="lg"
                animate
                isHovered={true} // plain emoji
            />
        </span>

        {/* Label tooltip */}
        <span className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs rounded px-1 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            {label}
        </span>
    </button>
))}

    </div>
)}


        </div>
    );
};



export const DisplayReactions = ({ reactions, forumId, highlightReaction, reaction_id,navigateToUserDetails }) => {
    const [modalData, setModalData] = useState({
        userReactions: [],
        lastEvaluatedKey: null,
        hasMore: false
    });

    const [activeTab, setActiveTab] = useState('All');
    const [isLoading, setIsLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [imageUrls, setImageUrls] = useState({});
    const router = useRouter()
    // Navigate to user profile
useEffect(() => {
    if (showModal) {
        // Disable background scroll
        document.body.style.overflow = 'hidden';
    } else {
        // Re-enable scroll
        document.body.style.overflow = '';
    }

    // Clean up on unmount
    return () => {
        document.body.style.overflow = '';
    };
}, [showModal]);




    // Get available reaction types from props
    const reactionTypes = reactions && Object.keys(reactions.counts)
        .filter(type => reactions.counts[type] > 0);

    // Sort reactions for display (from props)
    const sortedReactions = reactions && Object.entries(reactions.counts)
        .filter(([_, count]) => count > 0)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3);

    const loadReactions = async (type = 'All', loadMore = false) => {
        try {
            setIsLoading(true);

            const response = await apiClient.post('/listAllForumReactions', {
                command: 'listAllForumReactions',
                forum_id: forumId,
                limit: 20,
                reaction_type: type || 'All',
                lastEvaluatedKey: loadMore ? modalData.lastEvaluatedKey : null
            });

            const newData = response.data;
            const users = newData.user_reactions

            setModalData(prev => ({
                userReactions: loadMore
                    ? [...prev.userReactions, ...(newData.user_reactions || [])]
                    : newData.user_reactions || [],
                lastEvaluatedKey: newData.lastEvaluatedKey || null,
                // hasMore: !!newData.lastEvaluatedKey
            }));

            // Fetch user images
            const urlsObject = {};
            await Promise.all(
                users?.map(async (user) => {
                    if (user.fileKey) {
                        try {
                            const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
                                command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                                key: user.fileKey,
                            });
                            if (res.data) {
                                urlsObject[user.user_id] = res.data;
                            }
                        } catch (error) {
                            console.error('Error getting signed URL for user:', error);
                        }
                    }
                })
            );
            setImageUrls(urlsObject);

            if (!loadMore) {
                setActiveTab(type);
            }
            if (!showModal) {
                setShowModal(true);
            }
        } catch (err) {
            console.error("Error loading reactions", err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (highlightReaction && reaction_id) {
            loadReactions('All');
            setShowModal(true);
        }
    }, [reaction_id]);

    // highlight reaction
    useEffect(() => {
        if (reaction_id) {
            setTimeout(() => {
                const reactionElement = document.getElementById(`reaction-${reaction_id}`);
                if (reactionElement) {
                    reactionElement.scrollIntoView({
                        behavior: 'smooth',
                        block: 'center',
                        inline: 'nearest'
                    });
                    reactionElement.classList.add(
                        'transition-all',
                        'duration-500',
                        'ease-in-out',
                        'bg-gray-100',
                        'p-3',
                        'pt-2',
                        'mt-1',
                        'rounded-3xl'
                    );
                    // // Remove highlight after 3 seconds
                    // setTimeout(() => {
                    //   reactionElement.classList.remove(
                    //     'bg-gray-100', 
                    //     'transition-all', 
                    //     'rounded-3xl', 
                    //     'p-3', 
                    //     'pt-5', 
                    //     'duration-500', 
                    //     'ease-in-out'
                    //   );
                    // }, 3000);
                } else {
                    console.error("No reaction element found for reaction_id:", reaction_id);
                }
            }, 1000);  // Slight delay to allow DOM update
        }
    }, [reaction_id, modalData.userReactions]);

    const handleTabChange = (type) => {
        loadReactions(type);
    };

    const handleLoadMore = () => {
        if (modalData.hasMore) {
            loadReactions(activeTab, true);
        }
    };

    if (!reactions || reactions.total === 0) return null;

    return (
        <>
            {/* Reaction Display with Count (using props data) */}
     <div className="group relative flex items-center justify-center gap-1 cursor-pointer">
  <div className="flex items-center -space-x-1" onClick={() => loadReactions('All')} >
    {sortedReactions.map(([type], idx) => {
      const cfg = getReactionConfig(type);
      return (
        <div
          key={type}
          className={`
            w-5 h-5 flex items-center justify-center 
            rounded-full border border-gray-200
            ${cfg?.bg || 'bg-gray-100'}
          `}
        >
          <span className={`text-sm ${cfg?.color || 'text-gray-400'}`}>
            {cfg?.emoji || '👍'}
          </span>
        </div>
      );
    })}
  </div>

  <span
    className="text-xsl text-gray-600 dark:text-white font-medium hover:underline"
    onClick={() => loadReactions('All')}
  >
    {reactions.total}
  </span>
</div>



            {/* Modal with API-fetched data */}
            {showModal && (
                <div className="fixed  inset-0 bg-black/60 flex justify-center items-center z-50 p-4">
                    <div className="bg-bme_white rounded-lg max-w-xl w-full p-6 overflow-hidden h-[80vh]">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-semibold">Reactions</h2>
                            <button
                                onClick={() => setShowModal(false)}
                                className="text-gray-500 hover:text-gray-800"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Tabs */}
                        <div className="flex gap-4 border-b border-gray-200 dark:border-none mb-4 overflow-x-auto">
                            {['All', ...reactionTypes].map(type => {
                                const cfg = getReactionConfig(type);
                                const count = type === 'All'
                                    ? reactions.total
                                    : reactions.counts[type] || 0;
                                const label = type === 'All'
                                    ? `All · ${count}`
                                    : `${cfg?.label || type} · ${count}`;

                                return (
                                    <button
                                        key={type}
                                        className={`py-2 px-3 whitespace-nowrap ${activeTab === type
                                            ? 'border-b-2 border-blue-600 font-medium text-blue-600'
                                            : 'text-gray-600 hover:text-gray-800 dark:text-white'
                                            }`}
                                        onClick={() => handleTabChange(type)}
                                    >
                                        {label}
                                    </button>
                                );
                            })}
                        </div>

                        {/* User List */}
                        <div className="max-h-72 overflow-y-auto mb-4">

                            {modalData.userReactions.length === 0 ? (
                                <p className="text-center py-4 text-gray-500">No reactions found</p>
                            ) : (
                                modalData.userReactions.map(r => (
                                    <div
                                        key={`${r.user_id}-${r.reacted_on}`}
                                        id={`reaction-${r.reaction_id}`}
                                        className="flex items-center gap-3 py-2 border-b last:border-none"
                                    >
                                        <div className="bg-gray-300 rounded-full w-8 h-8 flex items-center justify-center text-white text-sm mr-2">
                                            {/* {r.user_name?.charAt(0)?.toUpperCase() || 'U'} */}
                                            {/* <img
                                                src={imageUrls[r.user_id] || setDefaultImage(r?.user_type, r?.user_gender, r?.fileKey)}
                                                alt="User image"
                                                onError={(e) => e.target.src = setDefaultImage(r?.user_type, r?.user_gender)}
                                                onClick={() => navigateToUserDetails(r.user_id, r.user_type)}
                                                className="w-10 h-10 rounded-full object-cover cursor-pointer"
                                            /> */}
                                            <div className="flex justify-center items-center pt-2 ml-2">
                                                <UserProfileImage
                                                    fileKey={r.fileKey}
                                                    imageUrl={imageUrls[r.user_id]}
                                                    name={r.author}
                                                    size={35}
                                                    className='cursor-pointer'
                                                />
                                            </div>
                                        </div>
                                        <div className="flex-1">
                                            <p
                                             onClick={() => {
    console.log("User Type:", r.user_type); // Add this line
    navigateToUserDetails(r.user_id, r.user_type);
  }}
                                                className="font-medium hover:underline cursor-pointer"
                                            >
                                                {r.author
                                                    ? `${r.author.length > 20 ? r.author.slice(0, 20) + '..' : r.author}`
                                                    : `User ${r.user_id}`
                                                }
                                            </p>

                                            <p className="text-xs text-gray-500">
                                                {formatDate(r.reacted_on)}
                                            </p>
                                        </div>
                                        <div className="ml-auto">
                                            <span className={`text-lg ${getReactionConfig(r.reaction_type)?.color || ''}`}>
                                                {getReactionConfig(r.reaction_type)?.emoji || '👍'}
                                            </span>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Load More Button */}
                        {modalData.hasMore && (
                            <div className="flex justify-center">
                                <button
                                    onClick={handleLoadMore}
                                    disabled={isLoading}
                                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-md text-sm font-medium disabled:opacity-50"
                                >
                                    {isLoading ? 'Loading...' : 'Load More'}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    );
};