import {createContext, useContext, useEffect, useReducer, useMemo} from "react";
import {initialState, contactReducer} from "./contactReducer.js";
import api from "../api.js"

export const ContactContext = createContext();

export const useContacts = () => {
    const context = useContext(ContactContext);
    if (!context) throw new Error("useContacts must be used within ContactProvider");
    return context;
};


function ContactProvider({children}) {

    const [state, dispatch] = useReducer(contactReducer, initialState);

    const setPage = (pageName) => {
        dispatch({type: "SET_PAGE", payload: pageName});
    }

    const showNotification = (text, type = "success") => {
        dispatch({type: "SET_NOTIFICATION", payload: {text, type}});
        setTimeout(() => {
            dispatch({type: "SET_NOTIFICATION", payload: ""});
        }, 3000);
    }

    const clearNotification = () => {
        setTimeout(() => {
            dispatch({type: "CLEAR_NOTIFICATION", payload: ""})
        }, 3000);
    }

    const addContact = async (newContact) => {
        try {
            const response = await api.post("/contacts", newContact);
            dispatch({type: "ADD_CONTACT", payload: response.data})
            return {success: true, contact: response.data};
        } catch (error) {
            dispatch({
                type: "SET_NOTIFICATION",
                payload: {text: "نقص فنی در افزودن مخاطب", type: "error"},
            });
            clearNotification();
            return {error: error.message}
        }
    }

    const deleteContact = async () => {
        const id = state.selectContactId;
        if (!id) return;
        try {
            await api.delete(`/contacts/${id}`);
            dispatch({type: "DELETE_CONTACT", payload: id});
            dispatch({type: "CLOSE_DELETE_MODAL"});
            dispatch({type: "SET_NOTIFICATION", payload: {text: "مخاطب با موفقیت حذف شد", type: "success"}})
            clearNotification();
        } catch (error) {
            console.log("Failed to delete contact:", error.message)
            dispatch({type: "SET_NOTIFICATION", payload: {text: "نقص فنی در حذف مخاطب", type: "error"}})
            clearNotification();
            return {error: error.message}
        }
    }

    const openDeleteModal = (id) => {
        dispatch({type: "OPEN_DELETE_MODAL", payload: id})
    }

    const closeDeleteModal = () => {
        dispatch({type: "CLOSE_DELETE_MODAL"})
    }

    const editHandler = async (contact) => {
        dispatch({type: "EDIT_CONTACT", payload: contact});
    }

    const selectContacts = (id) => {
        dispatch({type: "SELECT_CONTACTS", payload: id})
    }

    const deleteSelectedContacts = async () => {
        const ids = state.selectedContactIds;
        if (ids.length === 0) return;
        try {
            await Promise.all(ids.map((id) => api.delete(`/contacts/${id}`)));
            dispatch({type: "DELETE_SELECTED_CONTACTS", payload: ids})
            dispatch({type: "CLOSE_BULK_DELETE_MODAL"})
            dispatch({type: "SET_NOTIFICATION", payload: {text: "مخاطبین با موفقیت حذف شدند", type: "success"}})
            clearNotification();
        } catch (error) {
            console.log("Failed to delete contacts:", error.message);
            dispatch({
                type: "SET_NOTIFICATION",
                payload: {text: "نقص فنی در حذف گروهی", type: "error"},
            });
            clearNotification();
            return {error: error.message}
        }
    }

    const openBulkDeleteModal = () => {
        dispatch({type: "OPEN_BULK_DELETE_MODAL"});
    }

    const closeBulkDeleteModal = () => {
        dispatch({type: "CLOSE_BULK_DELETE_MODAL"});
    }

    const toggleSelectMode = () => {
        dispatch({type: "TOGGLE_SELECT_MODE"})
    };

    const setSearchContacts = (contact) => {
        dispatch({type: "SET_SEARCH_CONTACTS", payload: contact});
    }

    const updateContact = async (contact) => {
        try {
            const response = await api.patch(`/contacts/${contact.id}`, contact);
            dispatch({type: "UPDATE_CONTACT", payload: response.data});
            return {success: true, contact: response.data};
        } catch (error) {
            console.log("Failed to update contact:", error.message);
            dispatch({type: "SET_NOTIFICATION",
            payload: {text: "نقص فنی در ویرایش مخاطب", type: "error"}
            });
            clearNotification();
            return{ error: error.message }
        }
    }

    const closeEditContact = () => {
        dispatch({type: "CLOSE_EDIT_CONTACT"})
    }

    const filteredContacts = useMemo(() => {
        const search = state.searchContacts.toLowerCase();
        if (!search) return state.contacts;
        return state.contacts.filter((contact) => contact.name.toLowerCase().includes(search) ||
            contact.email.toLowerCase().includes(search)
        )
    }, [state.contacts, state.searchContacts]);

    const themeHandler = () => {
        const changeTheme = state.theme;
        if (changeTheme === "light" ? "dark" : "light") {
            dispatch({type: "TOGGLE_THEME"});
            showNotification(
                changeTheme === "dark" ? "☀️ Light mode on" : "🌙 Dark mode on", "error"
            )
        }
    }

    useEffect(() => {
        document.body.className = state.theme === "dark" ? "darkMode" : "";
    }, [state.theme]);


    useEffect(() => {
        const loadContacts = async () => {
            try {
                const response = await api.get("/contacts");
                dispatch({type: "SET_CONTACTS", payload: response.data});
            } catch (error) {
                console.error("Failed to load contacts:", error.message);
                dispatch({
                    type: "SET_NOTIFICATION",
                    payload: {text: "نقص فنی در گرفتن مخاطبین", type: "error"}
                });
                clearNotification();
            }
        }
        loadContacts();
    }, []);

    return (
        <ContactContext.Provider value={{
            ...state,
            dispatch,
            setPage,
            showNotification,
            clearNotification,
            addContact,
            deleteContact,
            openDeleteModal,
            closeDeleteModal,
            editHandler,
            selectContacts,
            deleteSelectedContacts,
            openBulkDeleteModal,
            closeBulkDeleteModal,
            toggleSelectMode,
            setSearchContacts,
            updateContact,
            closeEditContact,
            filteredContacts,
            themeHandler
        }}>
            {children}
        </ContactContext.Provider>
    );
}

export default ContactProvider;