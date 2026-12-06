const {normalize}=require('../public/vocabulary-core.js');

// Link a turn only when it contains an identifiable construction from the course.
const constructions=new Map([
 [2,/\bi have to \w+/],[4,/\bcan i \w+/],[5,/\bthis is (?:a |an |the |my |your |our |his |her |their )\w+/],
 [6,/\blet's \w+/],[102,/\bthat(?:'s| is) (?:a |an |the |my |your |our |his |her |their )\w+/],
 [103,/\bi(?:'m| am) (?!not |about to |going to |from now)(?!\w+ing\b)\w+/],
 [104,/\bit(?:'s| is) (?!not |going to |\w+ing\b)\w+/],[105,/\bi have (?:a |an |the |some |my |your |our |one |two |three )\w+/],
 [111,/\bi like \w+/],[112,/\bi (?:don't|do not) like \w+/],[114,/\bwhat(?:'s| is) (?:your|his|her|their) name\b/],
 [117,/\bthere(?:'s| is) (?!going to )\w+/],[118,/\bthere are (?!going to )\w+/],[9023,/\bi usually \w+/],[9026,/\bi sometimes \w+/],
 [9031,/\bi \w+(?: \w+){0,7} every day\b/],[9035,/\bi can \w+/],[9036,/\bi (?:can't|cannot) \w+/],
 [9037,/\bcan you \w+/],[9041,/\bi need (?!to )\w+/],[9044,/\bi (?:don't|do not) have to \w+/],
 [9049,/\blet me \w+/],[9050,/\bplease \w+\b|, please\b/],[9051,/\bwould you like (?!to )\w+/],
 [9052,/\bwould you like to \w+/],[9053,/\bwhat(?:'s| is) (?:this|that|the)\b/],
 [9054,/\bwhere(?:'s| is) \w+/],[9055,/\bwho(?:'s| is) \w+/],[9056,/\bwhen(?:'s| is) \w+/],
 [9063,/\bhow do you \w+/],[9064,/(?:^|[,;:]\s+)do you (?!know (?:where|if|what|how)\b)\w+/],
 [9066,/\bis there \w+/],[9067,/\bare there \w+/],[9068,/\bhow many \w+/],[9069,/\bhow much \w+/],
 [9073,/\bwere you (?!\w+ing\b)\w+/],[9074,/\bi went (?:to \w+|home\b|there\b)/],[9089,/\bi'll \w+/],
 [9092,/\bi'm going to \w+/],[9093,/\bi'm not going to \w+/],[9125,/\bexcuse me\b/],
 [9135,/\byou're welcome\b/],[9140,/\s+because (?!of )\w+\s+\w+/],[9148,/\b\w+[, ]+but (?!also )\w+\s+\w+/]
]);

function conversationText(text){return normalize(text).replace(/[.!?]+$/,'').trim()}
function conversationSegments(text){return text.split(/[.!?]+\s*/).map(conversationText).filter(Boolean)}
function conversationPatterns(text){
 const segments=conversationSegments(text);
 return [...constructions].filter(([,pattern])=>segments.some(line=>pattern.test(line))).map(([id])=>id);
}

module.exports={conversationText,conversationSegments,conversationPatterns};
