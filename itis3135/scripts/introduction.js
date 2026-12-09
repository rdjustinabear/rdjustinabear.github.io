"use strict";

(() => {
    const form = document.querySelector("#introduction-form");
    const main = document.querySelector("main");
    if (!(form instanceof HTMLFormElement) || !(main instanceof HTMLElement)) {
        return;
    }

    const coursesContainer = form.querySelector("[data-courses]");
    const imageInput = form.querySelector("#picture");
    const imagePreview = form.querySelector("[data-image-preview]");
    const clearButton = form.querySelector("[data-clear-form]");
    const addCourseButton = form.querySelector("[data-add-course]");
    const defaultImage = "images/roghann-justin-abear-profile.jpg";
    const defaultCourses = Array.from(coursesContainer.children, (course) => course.cloneNode(true));
    let nextCourseNumber = 5;
    let imageReadPromise = Promise.resolve(defaultImage);

    function fieldValue(name) {
        return form.elements.namedItem(name).value.trim();
    }

    function readImageFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.addEventListener("load", () => {
                if (typeof reader.result === "string") {
                    resolve(reader.result);
                } else {
                    reject(new Error("The selected image could not be read."));
                }
            });
            reader.addEventListener("error", () => {
                reject(new Error("The selected image could not be read."));
            });
            reader.readAsDataURL(file);
        });
    }

    function updateCourseLegends() {
        Array.from(coursesContainer.querySelectorAll("[data-course-legend]")).forEach((legend, index) => {
            legend.textContent = `Course ${index + 1}`;
        });
    }

    function addCourseField(row, labelText, fieldName, placeholder, type) {
        const id = `course-${nextCourseNumber}-${fieldName}`;
        const label = document.createElement("label");
        const control = type === "textarea" ? document.createElement("textarea") : document.createElement("input");
        label.htmlFor = id;
        label.append(`${labelText} `);
        control.id = id;
        control.name = fieldName;
        control.dataset[fieldName] = "";
        control.placeholder = placeholder;
        control.required = true;
        if (type === "textarea") {
            control.rows = 3;
        } else {
            control.type = "text";
        }
        label.append(control);
        row.append(label);
    }

    function createCourseRow() {
        const row = document.createElement("fieldset");
        row.className = "course-entry";
        const legend = document.createElement("legend");
        legend.dataset.courseLegend = "";
        legend.textContent = `Course ${nextCourseNumber}`;
        row.append(legend);

        addCourseField(row, "Department", "courseDepartment", "e.g., ITIS", "text");
        addCourseField(row, "Course Number", "courseNumber", "e.g., 3135", "text");
        addCourseField(row, "Course Name", "courseTitle", "Enter the course name", "text");
        addCourseField(row, "Reason for Taking It", "courseReason", "Explain why you are taking this course", "textarea");

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.dataset.removeCourse = "";
        removeButton.textContent = "Remove course";
        row.append(removeButton);
        nextCourseNumber += 1;
        return row;
    }

    function createBullet(list, labelText, value) {
        const item = document.createElement("li");
        const label = document.createElement("strong");
        label.textContent = `${labelText}:`;
        item.append(label, ` ${value}`);
        list.append(item);
        return item;
    }

    function collectCourses() {
        return Array.from(coursesContainer.querySelectorAll(".course-entry"), (row) => ({
            department: row.querySelector("[data-course-department]").value.trim(),
            number: row.querySelector("[data-course-number]").value.trim(),
            title: row.querySelector("[data-course-title]").value.trim(),
            reason: row.querySelector("[data-course-reason]").value.trim(),
        }));
    }

    function collectProfileLinks() {
        return Array.from({ length: 6 }, (_, index) => ({
            label: fieldValue(`linkLabel${index + 1}`),
            url: fieldValue(`linkUrl${index + 1}`),
        }));
    }

    function validateProfileLinks() {
        for (let index = 1; index <= 6; index += 1) {
            const input = form.elements.namedItem(`linkUrl${index}`);
            input.setCustomValidity("");
            let url;
            try {
                url = new URL(input.value);
            } catch (error) {
                if (error instanceof TypeError) {
                    input.setCustomValidity("Enter a valid http or https URL.");
                    return false;
                }
                throw error;
            }
            if (url.protocol !== "http:" && url.protocol !== "https:") {
                input.setCustomValidity("Profile links must use http or https.");
                return false;
            }
        }
        return true;
    }

    function validateRequiredText() {
        let valid = true;
        form.querySelectorAll("[required]").forEach((control) => {
            if (control.type === "date" || control.type === "url") {
                return;
            }
            if (control.value.trim()) {
                control.setCustomValidity("");
            } else {
                control.setCustomValidity("Please fill out this field.");
                valid = false;
            }
        });
        return valid;
    }

    function updateProfileFooter(links) {
        const paragraph = document.querySelector('footer nav[aria-label="My web profiles"] p');
        if (!paragraph) {
            return;
        }

        paragraph.replaceChildren();
        links.forEach((link, index) => {
            if (index > 0) {
                paragraph.append(" | ");
            }
            const anchor = document.createElement("a");
            anchor.href = link.url;
            anchor.target = "_blank";
            anchor.rel = "noopener noreferrer";
            anchor.textContent = link.label;
            paragraph.append(anchor);
        });
    }

    function renderIntroduction(imageSource) {
        const firstName = fieldValue("firstName");
        const middleName = fieldValue("middleName");
        const nickname = fieldValue("nickname");
        const lastName = fieldValue("lastName");
        const preferredName = nickname || firstName;
        const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ");
        const courses = collectCourses();
        const profileLinks = collectProfileLinks();
        const heading = document.createElement("h2");
        heading.textContent = "Introduction Form";

        const acknowledgment = document.createElement("p");
        const dateParts = fieldValue("acknowledgmentDate").split("-");
        const dateText = `${Number(dateParts[1])}/${Number(dateParts[2])}/${dateParts[0].slice(-2)}`;
        const initials = `${preferredName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
        acknowledgment.textContent = `${fieldValue("acknowledgment")} - ${initials} ${dateText}`;

        const nameHeading = document.createElement("h3");
        nameHeading.textContent = fullName;
        const mascotHeading = document.createElement("h6");
        mascotHeading.textContent = `${preferredName} ${lastName} ${fieldValue("divider")} ${fieldValue("adjective")} ${fieldValue("animal")}`;

        const figure = document.createElement("figure");
        const image = document.createElement("img");
        image.src = imageSource;
        image.alt = fieldValue("pictureAlt");
        if (imageSource === defaultImage) {
            image.width = 350;
            image.height = 640;
        }
        const caption = document.createElement("figcaption");
        caption.textContent = fieldValue("pictureCaption");
        figure.append(image, caption);

        const statement = document.createElement("p");
        statement.textContent = fieldValue("personalStatement");
        const bullets = document.createElement("ul");
        createBullet(bullets, "Personal Background", fieldValue("personalBackground"));
        createBullet(bullets, "Professional Background", fieldValue("professionalBackground"));
        createBullet(bullets, "Academic Background", fieldValue("academicBackground"));
        createBullet(bullets, "Primary Work Computer", fieldValue("primaryWorkComputer"));
        createBullet(bullets, "Primary Work Location", fieldValue("primaryWorkLocation"));
        createBullet(bullets, "Alternate Computer & Location", fieldValue("alternateComputerLocation"));

        const courseItem = document.createElement("li");
        const courseLabel = document.createElement("strong");
        courseLabel.textContent = "Courses I’m Taking, & Why:";
        courseItem.append(courseLabel);
        const courseList = document.createElement("ol");
        courses.forEach((course) => {
            const item = document.createElement("li");
            const courseName = `${course.department} ${course.number} - ${course.title}`;
            if (course.department.toUpperCase() === "ITIS" && course.number === "3135") {
                const link = document.createElement("a");
                link.href = "contract.html";
                link.textContent = courseName;
                item.append(link);
            } else {
                item.append(courseName);
            }
            item.append(`: ${course.reason}`);
            courseList.append(item);
        });
        courseItem.append(courseList);
        bullets.append(courseItem);

        const funnyItem = fieldValue("funnyItem");
        if (funnyItem) {
            createBullet(bullets, "Interesting Thing to Remember", funnyItem);
        }
        const somethingToShare = fieldValue("somethingToShare");
        if (somethingToShare) {
            createBullet(bullets, "Something I Would Like to Share", somethingToShare);
        }

        const quote = document.createElement("blockquote");
        const quoteText = document.createElement("p");
        quoteText.textContent = fieldValue("quote");
        const quoteAuthor = document.createElement("cite");
        quoteAuthor.textContent = `~ ${fieldValue("quoteAuthor")}`;
        quote.append(quoteText, quoteAuthor);

        const restart = document.createElement("p");
        restart.className = "form-actions";
        const restartLink = document.createElement("a");
        restartLink.href = "introduction_form.html";
        restartLink.textContent = "Reset the form and start again";
        restart.append(restartLink);

        main.replaceChildren(
            heading,
            acknowledgment,
            nameHeading,
            mascotHeading,
            figure,
            statement,
            bullets,
            quote,
            restart,
        );
        document.title = "Justin Abear's Jesting Axolotl | ITIS3135 | Introduction Form";
        updateProfileFooter(profileLinks);
    }

    addCourseButton.addEventListener("click", () => {
        coursesContainer.append(createCourseRow());
        updateCourseLegends();
    });

    coursesContainer.addEventListener("click", (event) => {
        const removeButton = event.target.closest("[data-remove-course]");
        if (removeButton) {
            removeButton.closest(".course-entry").remove();
            updateCourseLegends();
        }
    });

    imageInput.addEventListener("change", () => {
        imageInput.setCustomValidity("");
        const file = imageInput.files[0];
        if (!file) {
            imageReadPromise = Promise.resolve(defaultImage);
            imagePreview.src = defaultImage;
            return;
        }
        if (!file.type.startsWith("image/")) {
            imageInput.setCustomValidity("Choose an image file.");
            imagePreview.src = defaultImage;
            imageReadPromise = Promise.resolve(null);
            imageInput.reportValidity();
            return;
        }
        const selectedFile = file;
        imageReadPromise = readImageFile(file).then((source) => {
            if (imageInput.files[0] === selectedFile) {
                imagePreview.src = source;
            }
            return source;
        }).catch(() => {
            if (imageInput.files[0] === selectedFile) {
                imageInput.setCustomValidity("The selected image could not be read. Choose a different image.");
                imageInput.reportValidity();
            }
            return null;
        });
    });

    form.querySelectorAll('input[type="url"]').forEach((input) => {
        input.addEventListener("input", () => input.setCustomValidity(""));
    });

    clearButton.addEventListener("click", () => {
        form.querySelectorAll("input, textarea").forEach((control) => {
            control.value = "";
            control.setCustomValidity("");
        });
        imageReadPromise = Promise.resolve(defaultImage);
        imagePreview.src = defaultImage;
    });

    form.addEventListener("reset", () => {
        form.querySelectorAll("input, textarea").forEach((control) => control.setCustomValidity(""));
        imageReadPromise = Promise.resolve(defaultImage);
        window.setTimeout(() => {
            coursesContainer.replaceChildren(...defaultCourses.map((course) => course.cloneNode(true)));
            updateCourseLegends();
            imageInput.value = "";
            imagePreview.src = defaultImage;
            nextCourseNumber = 5;
        }, 0);
    });

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!validateRequiredText() || !form.reportValidity()) {
            return;
        }
        if (!validateProfileLinks()) {
            form.reportValidity();
            return;
        }
        const imageSource = await imageReadPromise;
        if (!imageSource || !form.reportValidity()) {
            return;
        }
        renderIntroduction(imageSource);
    });
})();
