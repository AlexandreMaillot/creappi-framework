/// Adresses des pages légales publiées sur Firebase Hosting.
abstract final class LegalUrls {
  static const _baseUrl = 'https://{{FIREBASE_PROJECT_ID}}.web.app';

  static const privacyPolicy = '$_baseUrl/privacy_policy.html';
  static const legalNotice = '$_baseUrl/legal_notice.html';
  static const termsOfService = '$_baseUrl/terms_of_service.html';
}
