export const IsHtmlContentEmpty = (html) => {
    if (!html) return true;

    const temp = document.createElement("div");
    temp.innerHTML = html;

    return temp.textContent.trim() === "";
};
