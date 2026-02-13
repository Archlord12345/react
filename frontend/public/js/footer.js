/**
 * footer.js - Chargement automatique du footer
 */
document.addEventListener("DOMContentLoaded", function () {
  const footerHTML = `
  <footer id="footer" class="footer">
    <div class="container">
      <div class="row gy-4">
        <div class="col-lg-5 col-md-12 footer-info">
            <h3 class="text-white">
              <p id="footer-description" style="font-size: 1rem; line-height: 1.6; font-weight: normal;">Chargement de la description...</p>
            </h3>
          

          <div class="social-links d-flex mt-4" id="footer-social-links">
            <a href="#" class="twitter"><i class='bx bxl-twitter'></i></a>
            <a href="#" class="facebook"><i class="bx bxl-facebook"></i></a>
            <a href="#" class="linkedin"><i class="bx bxl-linkedin"></i></a>
          </div>
        </div>

        <div class="col-lg-2 col-6 footer-links">
          <h4 id="footer-category-1-title">Liens Utiles</h4>
          <ul id="footer-category-1-links">
            <li><i class="bx bx-chevron-right"></i> <a href="#">Chargement...</a></li>
          </ul>
        </div>

        <div class="col-lg-2 col-6 footer-links">
          <h4 id="footer-category-2-title">Le Département</h4>
          <ul id="footer-category-2-links">
            <li><i class="bx bx-chevron-right"></i> <a href="#">Chargement...</a></li>
          </ul>
        </div>

        <div class="col-lg-3 col-md-12 footer-contact text-center text-md-start" id="footer-contact-info">
          <h4>Contact</h4>
          <p class="text-white">
            Chargement des contacts...
          </p>
        </div>
      </div>
    </div>

    <div class="copyright">
      <div class="container text-center">
        &copy; Copyright <strong><span>Département de Mathématiques</span></strong>. All Rights Reserved
      </div>
    </div>
  </footer>
    `;

  // Recherche d'un élément existant id="footer" ou d'une balise <footer> pour le remplacer
  const existingFooter = document.getElementById('footer') || document.querySelector('footer');

  if (existingFooter) {
    existingFooter.outerHTML = footerHTML;
  } else {
    document.body.insertAdjacentHTML('beforeend', footerHTML);
  }
});
