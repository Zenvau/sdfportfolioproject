document.addEventListener("DOMContentLoaded", () => {
  const navLinks = document.querySelectorAll(".links");
  const sections = document.querySelectorAll(".content");

  function makeActive(link) {
    navLinks.forEach(item => item.classList.remove("active"));
    link.classList.add("active");
  }

  navLinks.forEach(link => {
    link.addEventListener("click", () => {
      makeActive(link);
    });
  });

  const options = {
    root: null,
    rootMargin: "-50px 0px -80% 0px", 
    threshold: 0
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute("id");
        const matchingLink = document.querySelector(`.links[href="#${id}"]`);
        
        if (matchingLink) {
          makeActive(matchingLink);
        }
      }
    });
  }, options);

  sections.forEach(section => observer.observe(section));
});