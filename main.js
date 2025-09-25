let books = []

const DATA_TEST_ID = "data-testid"
const RENDER_EVENT = "RENDER_EVENT"

const renderEvent = (isSave) => document.dispatchEvent(new CustomEvent(RENDER_EVENT, { "detail": isSave }))

const generateBook = (data) => {
    const generatedId = Number(new Date())

    return {
        id: data.id || generatedId,
        title: data.title,
        author: data.author,
        year: Number(data.year),
        isComplete: data.isComplete,
    }
}

const makeBook = () => {
    const id = document.getElementById("bookFormId").value
    const title = document.getElementById("bookFormTitle").value
    const author = document.getElementById("bookFormAuthor").value
    const year = document.getElementById("bookFormYear").value
    const isComplete = document.getElementById("bookFormIsComplete").checked

    const book = generateBook({ id, title, author, year, isComplete })

    if (id !== "") {
        const bookIndex = books.findIndex(data => data.id.toString() === id)
        books[bookIndex] = book
        renderEvent(true)
    } else {
        books.push(book)
        renderEvent(true)
    }

    document.getElementById("bookFormId").value = ""
    document.getElementById("bookFormTitle").value = ""
    document.getElementById("bookFormAuthor").value = ""
    document.getElementById("bookFormYear").value = ""
    document.getElementById("bookFormIsComplete").checked = false
}

const deleteBook = (id) => {
    books = books.filter(data => data.id !== id)

    renderEvent(true)
}

const isCompleteBook = (id) => {
    const bookIndex = books.findIndex(data => data.id === id)

    books[bookIndex].isComplete = !books[bookIndex].isComplete

    renderEvent(true)
}

const replaceEditInput = (id) => {
    const bookIndex = books.findIndex(data => data.id === id)

    document.getElementById("bookFormId").value = books[bookIndex].id
    document.getElementById("bookFormTitle").value = books[bookIndex].title
    document.getElementById("bookFormAuthor").value = books[bookIndex].author
    document.getElementById("bookFormYear").value = books[bookIndex].year
    document.getElementById("bookFormIsComplete").checked = books[bookIndex].isComplete
}

const makeBookElement = (data) => {
    const iconMaker = (icon) => {
        const img = document.createElement("img")
        img.src = `../assets/images/${icon}.png`
        img.alt = icon
        img.className = "icon-button"

        return img
    }

    const completeButton = document.createElement("button")
    completeButton.setAttribute(DATA_TEST_ID, "bookItemIsCompleteButton")
    completeButton.className = "action-button"
    completeButton.append(data.isComplete ? iconMaker("check") : iconMaker("uncheck"))
    completeButton.addEventListener("click", () => isCompleteBook(data.id))

    const deleteButton = document.createElement("button")
    deleteButton.setAttribute(DATA_TEST_ID, "bookItemDeleteButton")
    deleteButton.className = "action-button"
    deleteButton.append(iconMaker("trash"))
    deleteButton.addEventListener("click", () => deleteBook(data.id))

    const editButton = document.createElement("button")
    editButton.setAttribute(DATA_TEST_ID, "bookItemEditButton")
    editButton.className = "action-button"
    editButton.append(iconMaker("edit"))
    editButton.addEventListener("click", () => replaceEditInput(data.id))

    const actionContainer = document.createElement("div")
    actionContainer.className = "action-container"

    actionContainer.append(completeButton, deleteButton, editButton)

    const bookTitle = document.createElement("h3")
    bookTitle.setAttribute(DATA_TEST_ID, "bookItemTitle")
    bookTitle.innerText = data.title

    const bookAuthor = document.createElement("p")
    bookAuthor.setAttribute(DATA_TEST_ID, "bookItemAuthor")
    bookAuthor.innerText = "Author: " + data.author

    const bookYear = document.createElement("p")
    bookYear.setAttribute(DATA_TEST_ID, "bookItemYear")
    bookYear.innerText = "Year: " + data.year

    const container = document.createElement("div")
    container.className = "book-container"
    container.setAttribute(DATA_TEST_ID, "bookItem")
    container.setAttribute("data-bookid", data.id)
    container.append(bookTitle, bookAuthor, bookYear, actionContainer)

    return container
}

const searchBook = () => {
    const searchInput = document.getElementById("searchBookTitle").value
    const lowercasedInput = searchInput ? searchInput.toLowerCase() : ""

    books = localStorage.getItem("books") ? JSON.parse(localStorage.getItem("books")) : books
    
    if (searchInput) {
        books = books.filter(data => {
            const indexSearch = data.title.toLowerCase().search(lowercasedInput)

            if (indexSearch !== -1) {
                return data
            } else {
                return false
            }
        })
    }

    renderEvent()
}

window.addEventListener("DOMContentLoaded", () => {
    document.getElementById("bookForm").addEventListener("submit", (e) => {
        e.preventDefault()
        makeBook()
    })

    document.getElementById("searchBook").addEventListener("submit", (e) => {
        e.preventDefault()
        searchBook()
    })

    document.addEventListener(RENDER_EVENT, (e) => {
        const incompleteBookList = document.getElementById("incompleteBookList")
        incompleteBookList.innerHTML = ''

        const completeBookList = document.getElementById("completeBookList")
        completeBookList.innerHTML = ''

        for (const bookItem of books) {
            const book = makeBookElement(bookItem)

            if (!bookItem.isComplete) {
                incompleteBookList.append(book)
            } else {
                completeBookList.append(book)
            }
        }

        e.detail && localStorage.setItem("books", JSON.stringify(books))
    })

    books = localStorage.getItem("books") ? JSON.parse(localStorage.getItem("books")) : []
    renderEvent(true)
})