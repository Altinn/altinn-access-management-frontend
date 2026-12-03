using Altinn.AMUI.Health;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.OpenApi.Models;
using Swashbuckle.AspNetCore.Swagger;

namespace Altinn.AMUI.Tests.Swagger
{
    /// <summary>
    /// Tests for the generated swagger document. It is only served in Development, so a model or
    /// attribute that breaks generation would otherwise go unnoticed.
    /// </summary>
    public class SwaggerDocumentTest : IClassFixture<CustomWebApplicationFactory<HealthCheck>>
    {
        private readonly CustomWebApplicationFactory<HealthCheck> _factory;

        /// <summary>
        /// Default constructor
        /// </summary>
        /// <param name="fixture">The web application fixture</param>
        public SwaggerDocumentTest(CustomWebApplicationFactory<HealthCheck> fixture)
        {
            _factory = fixture;
        }

        /// <summary>
        /// The swagger document can be generated, takes its descriptions from the XML
        /// documentation, and gives the status code an endpoint really answers with.
        /// </summary>
        [Fact]
        public void GetSwagger_GeneratesDocumentWithDeclaredStatusCodes()
        {
            ISwaggerProvider swaggerProvider = _factory.Services.GetRequiredService<ISwaggerProvider>();

            OpenApiDocument document = swaggerProvider.GetSwagger("v1");

            OpenApiOperation revoke = document.Paths["/accessmanagement/api/v1/singleright/revoke"].Operations[OperationType.Delete];
            Assert.False(string.IsNullOrEmpty(revoke.Summary));
            Assert.Contains("204", revoke.Responses.Keys);
            Assert.DoesNotContain("200", revoke.Responses.Keys);
        }
    }
}
