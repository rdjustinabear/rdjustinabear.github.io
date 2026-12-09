"use strict";

(() => {
    const form = document.querySelector("#introduction-form");
    const main = document.querySelector("main");
    if (!(form instanceof HTMLFormElement) || !(main instanceof HTMLElement)) {
        return;
    }

    const generatedOutput = main.querySelector("[data-generated-output]");
    if (!(generatedOutput instanceof HTMLElement)) {
        throw new Error("The generated output container is missing.");
    }

    const coursesContainer = form.querySelector("[data-courses]");
    const imageInput = form.querySelector("#picture");
    const imagePreview = form.querySelector("[data-image-preview]");
    const clearButton = form.querySelector("[data-clear-form]");
    const addCourseButton = form.querySelector("[data-add-course]");
    const defaultImage = "images/roghann-justin-abear-profile.jpg";
    const defaultCourses = Array.from(coursesContainer.children, (course) => course.cloneNode(true));
    let nextCourseNumber = 4;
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
            courseNumber: row.querySelector("[data-course-number]").value.trim(),
            courseTitle: row.querySelector("[data-course-title]").value.trim(),
            reasonForTaking: row.querySelector("[data-course-reason]").value.trim()
        }));
    }

    function collectProfileLinks() {
        return Array.from({ length: 6 }, (_, index) => ({
            label: fieldValue(`linkLabel${index + 1}`),
            url: fieldValue(`linkUrl${index + 1}`)
        }));
    }

    function safeHttpUrl(value) {
        let url;
        try {
            url = new URL(value);
        } catch (error) {
            if (error instanceof TypeError) {
                return null;
            }
            throw error;
        }
        return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
    }

    function validateProfileLinks() {
        for (let index = 1; index <= 6; index += 1) {
            const input = form.elements.namedItem(`linkUrl${index}`);
            input.setCustomValidity("");
            if (!safeHttpUrl(input.value)) {
                input.setCustomValidity("Enter a valid http or https URL.");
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

    function createProfileNavigation(links) {
        const navigation = document.createElement("nav");
        navigation.setAttribute("aria-label", "My web profiles");
        const paragraph = document.createElement("p");
        links.forEach((link, index) => {
            if (index > 0) {
                paragraph.append(" | ");
            }
            const safeUrl = safeHttpUrl(link.url);
            if (safeUrl) {
                const anchor = document.createElement("a");
                anchor.href = safeUrl;
                anchor.target = "_blank";
                anchor.rel = "noopener noreferrer";
                anchor.textContent = link.label;
                paragraph.append(anchor);
            } else {
                const text = document.createElement("span");
                text.textContent = link.url ? `${link.label} (${link.url})` : link.label;
                paragraph.append(text);
            }
        });
        navigation.append(paragraph);
        return navigation;
    }

    function updateProfileFooter(links) {
        const navigation = document.querySelector('footer nav[aria-label="My web profiles"]');
        if (navigation) {
            navigation.replaceWith(createProfileNavigation(links));
        }
    }

    function createProfileFooter(links) {
        const footer = document.createElement("footer");
        footer.append(createProfileNavigation(links));
        return footer;
    }

    function collectFormData(imageSource) {
        return {
            firstName: fieldValue("firstName"),
            middleName: fieldValue("middleName"),
            nickname: fieldValue("nickname"),
            lastName: fieldValue("lastName"),
            acknowledgment: fieldValue("acknowledgment"),
            acknowledgmentDate: fieldValue("acknowledgmentDate"),
            prettyNameDivider: fieldValue("divider"),
            adjectives: fieldValue("adjective"),
            animal: fieldValue("animal"),
            img: imageSource,
            pictureAlt: fieldValue("pictureAlt"),
            caption: fieldValue("pictureCaption"),
            personalInfo: {
                statement: fieldValue("personalStatement"),
                personalBackground: fieldValue("personalBackground"),
                professionalBackground: fieldValue("professionalBackground"),
                academicBackground: fieldValue("academicBackground"),
                primaryWorkComputer: fieldValue("primaryWorkComputer"),
                primaryWorkLocation: fieldValue("primaryWorkLocation"),
                alternateComputerLocation: fieldValue("alternateComputerLocation")
            },
            courses: collectCourses(),
            quote: fieldValue("quote"),
            quoteAuthor: fieldValue("quoteAuthor"),
            funnyItem: fieldValue("funnyItem"),
            somethingToShare: fieldValue("somethingToShare"),
            footerLinks: collectProfileLinks()
        };
    }

    function formatAcknowledgmentDate(value) {
        const dateParts = value.split("-");
        if (dateParts.length !== 3) {
            return value;
        }
        return `${Number(dateParts[1])}/${Number(dateParts[2])}/${dateParts[0]}`;
    }

    function createIntroductionMain(data, headingText) {
        const result = document.createElement("main");
        const heading = document.createElement("h2");
        heading.textContent = headingText;

        const acknowledgment = document.createElement("p");
        const preferredName = data.nickname || data.firstName;
        const initials = `${preferredName.charAt(0)}${data.lastName.charAt(0)}`.toUpperCase();
        const dateText = formatAcknowledgmentDate(data.acknowledgmentDate);
        acknowledgment.textContent = `${data.acknowledgment} - ${initials} ${dateText}`;

        const nameHeading = document.createElement("h3");
        const givenNames = [data.firstName, data.middleName].filter(Boolean).join(" ");
        nameHeading.textContent = [data.lastName, givenNames].filter(Boolean).join(", ");
        const mascotHeading = document.createElement("h6");
        mascotHeading.textContent = `${preferredName} ${data.lastName} ${data.prettyNameDivider} ${data.adjectives} ${data.animal}`;

        const figure = document.createElement("figure");
        const image = document.createElement("img");
        image.src = data.img;
        image.alt = data.pictureAlt;
        if (data.img === defaultImage) {
            image.width = 350;
            image.height = 640;
        }
        const caption = document.createElement("figcaption");
        caption.textContent = data.caption;
        figure.append(image, caption);

        const statement = document.createElement("p");
        statement.textContent = data.personalInfo.statement;
        const bullets = document.createElement("ul");
        createBullet(bullets, "Personal Background", data.personalInfo.personalBackground);
        createBullet(bullets, "Professional Background", data.personalInfo.professionalBackground);
        createBullet(bullets, "Academic Background", data.personalInfo.academicBackground);
        createBullet(bullets, "Primary Work Computer", data.personalInfo.primaryWorkComputer);
        createBullet(bullets, "Primary Work Location", data.personalInfo.primaryWorkLocation);
        createBullet(bullets, "Alternate Computer & Location", data.personalInfo.alternateComputerLocation);

        const courseItem = document.createElement("li");
        const courseLabel = document.createElement("strong");
        courseLabel.textContent = "Courses I’m Taking, & Why:";
        courseItem.append(courseLabel);
        const courseList = document.createElement("ol");
        data.courses.forEach((course) => {
            const item = document.createElement("li");
            const courseName = `${course.department} ${course.courseNumber} - ${course.courseTitle}`;
            if (course.department.toUpperCase() === "ITIS" && course.courseNumber === "3135") {
                const link = document.createElement("a");
                link.href = "contract.html";
                link.textContent = courseName;
                item.append(link);
            } else {
                item.append(courseName);
            }
            item.append(`: ${course.reasonForTaking}`);
            courseList.append(item);
        });
        courseItem.append(courseList);
        bullets.append(courseItem);

        if (data.funnyItem) {
            createBullet(bullets, "Interesting Thing to Remember", data.funnyItem);
        }
        if (data.somethingToShare) {
            createBullet(bullets, "Something I Would Like to Share", data.somethingToShare);
        }

        const quote = document.createElement("blockquote");
        const quoteText = document.createElement("p");
        quoteText.textContent = data.quote;
        const quoteAuthor = document.createElement("cite");
        quoteAuthor.textContent = `~ ${data.quoteAuthor}`;
        quote.append(quoteText, quoteAuthor);

        result.append(heading, acknowledgment, nameHeading, mascotHeading, figure, statement, bullets, quote);
        return result;
    }

    function renderIntroduction(data) {
        const result = createIntroductionMain(data, "Introduction Form");
        const restart = document.createElement("p");
        restart.className = "form-actions";
        const restartLink = document.createElement("a");
        restartLink.href = "introduction_form.html";
        restartLink.textContent = "Reset the form and start again";
        restart.append(restartLink);
        result.append(restart);
        main.replaceChildren(...Array.from(result.childNodes));
        document.title = "Justin Abear's Jesting Axolotl | ITIS3135 | Introduction Form";
        updateProfileFooter(data.footerLinks);
    }

    function generateHtml(data) {
        const generatedMain = createIntroductionMain(data, "Introduction");
        const generatedFooter = createProfileFooter(data.footerLinks);
        const title = document.createElement("title");
        title.textContent = `${data.lastName}, ${data.firstName} | Introduction`;
        const markup = [generatedMain.outerHTML, generatedFooter.outerHTML].join("\n").replace(/></g, ">\n<");
        return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  ${title.outerHTML}
  <link rel="stylesheet" href="styles/default.css">
</head>
<body>
${markup}
</body>
</html>`;
    }

    function escapeXml(value) {
        return String(value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&apos;");
    }

    function serializeXmlNode(name, value, depth) {
        const indent = "  ".repeat(depth);
        if (Array.isArray(value)) {
            const itemName = name === "courses" ? "course" : "link";
            const items = value.map((item) => serializeXmlNode(itemName, item, depth + 1)).join("\n");
            return `${indent}<${name}>\n${items}\n${indent}</${name}>`;
        }
        if (value !== null && typeof value === "object") {
            const children = Object.entries(value)
                .map(([key, child]) => serializeXmlNode(key, child, depth + 1))
                .join("\n");
            return `${indent}<${name}>\n${children}\n${indent}</${name}>`;
        }
        return `${indent}<${name}>${escapeXml(value)}</${name}>`;
    }

    function generateXml(data) {
        const elements = Object.entries(data)
            .map(([key, value]) => serializeXmlNode(key, value, 1))
            .join("\n");
        return `<?xml version="1.0" encoding="UTF-8"?>\n<introduction>\n${elements}\n</introduction>`;
    }

    function updateGeneratedOutput(format, value) {
        const outputId = `generated-${format}-output`;
        let textarea = generatedOutput.querySelector(`#${outputId}`);
        if (!textarea) {
            const wrapper = document.createElement("div");
            wrapper.className = "generated-output-item";
            wrapper.dataset.generatedFormat = format;
            const label = document.createElement("label");
            label.htmlFor = outputId;
            label.textContent = `Generated ${format.toUpperCase()}`;
            textarea = document.createElement("textarea");
            textarea.id = outputId;
            textarea.rows = 20;
            textarea.readOnly = true;
            textarea.spellcheck = false;
            wrapper.append(label, textarea);

            const order = ["html", "json", "xml"];
            const position = order.indexOf(format);
            const nextOutput = Array.from(generatedOutput.children).find((child) =>
                order.indexOf(child.dataset.generatedFormat) > position
            );
            generatedOutput.insertBefore(wrapper, nextOutput || null);
        }
        textarea.value = value;
        generatedOutput.hidden = false;
    }

    form.querySelectorAll("[data-generate-format]").forEach((button) => {
        button.addEventListener("click", async () => {
            const imageSource = await imageReadPromise;
            if (!imageSource) {
                imageInput.reportValidity();
                return;
            }
            const data = collectFormData(imageSource);
            const format = button.dataset.generateFormat;
            let output;
            if (format === "html") {
                output = generateHtml(data);
            } else if (format === "json") {
                output = JSON.stringify(data, null, 2);
            } else if (format === "xml") {
                output = generateXml(data);
            } else {
                throw new Error(`Unsupported output format: ${format}`);
            }
            updateGeneratedOutput(format, output);
        });
    });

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
        generatedOutput.replaceChildren();
        generatedOutput.hidden = true;
        imageReadPromise = Promise.resolve(defaultImage);
        imagePreview.src = defaultImage;
    });

    form.addEventListener("reset", () => {
        form.querySelectorAll("input, textarea").forEach((control) => control.setCustomValidity(""));
        generatedOutput.replaceChildren();
        generatedOutput.hidden = true;
        imageReadPromise = Promise.resolve(defaultImage);
        window.setTimeout(() => {
            coursesContainer.replaceChildren(...defaultCourses.map((course) => course.cloneNode(true)));
            updateCourseLegends();
            imageInput.value = "";
            imagePreview.src = defaultImage;
            nextCourseNumber = 4;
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
        renderIntroduction(collectFormData(imageSource));
    });
})();
