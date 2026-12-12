import {
    initUserDatabase,
    getProfile,
    getAllDecks
} from "../userDatabase/userDatabase.js";

import { initializeWebsite } from "../siteInit.js";

const userName = document.getElementById("userName");
const userIcon = document.getElementById("avatar");




async function profileName(profile){
    userName.innerText = profile.username;
    userIcon.innerText = profile.username[0];
}

async function main() {
    
    const result = await initializeWebsite();

    if (result.created) {
        console.log("首次進入網站，已建立預設單字庫！");
    } else {
        console.log("預設單字庫已存在！");
    }

    console.log("預設牌組：", result.deck);


    await initUserDatabase();
    const profile = await getProfile();
    const decks = await getAllDecks();

    await profileName(profile);
    console.log("個人資料：", profile);
    console.log("我的牌組：", decks);
}

main().catch(console.error);

//-----