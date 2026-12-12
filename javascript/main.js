import {
    getWords,
    getWordById,
    searchWords
} from "./util/database.js";

async function main() {
    const words = await getWords();

    console.log(words);
}

main();