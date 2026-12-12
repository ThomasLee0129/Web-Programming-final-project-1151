let WordArray;
const WORD_LIST = document.getElementById("word-list-page");


loadWordListJson();
showWordList(WordArray);

function loadWordListJson(){
    WordArray = [["adf","aweg"], "one" , "owefh" , "one" , "owefh" , "one" , "owefh" , "one" , "owefh" , "one" , "owefh" , "one" , "owefh" , "one" , "owefh" , "one" , "owefh"];
}

function showWordList(wordlist){
    WORD_LIST.innerHTML = wordlist.map(item => `<div class="wordCard"><p>${item}</p></div>`).join("");
}