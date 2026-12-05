using Xunit;
using FluentAssertions;
using Cronsole.Agent;

namespace Cronsole.Agent.Tests
{
    public class AgentConfigTests
    {
        [Theory]
        [InlineData("env", "file", "def", "env")]   // env wins
        [InlineData(null, "file", "def", "file")]   // fall back to file
        [InlineData("", "file", "def", "file")]     // blank env is ignored
        [InlineData("  ", "file", "def", "file")]   // whitespace env is ignored
        [InlineData(null, null, "def", "def")]      // fall back to default
        [InlineData(null, "  ", "def", "def")]      // whitespace file is ignored
        public void Pick_ResolvesInPrecedenceOrder(string? env, string? file, string? fallback, string expected)
        {
            AgentConfig.Pick(env, file, fallback).Should().Be(expected);
        }

        [Theory]
        [InlineData("http://localhost:3000", false, false)]
        [InlineData("http://127.0.0.1:3000", false, false)]
        [InlineData("ws://[::1]:3000", false, false)]
        [InlineData("https://cronsole.example.com", false, false)]
        [InlineData("wss://cronsole.example.com", false, false)]
        [InlineData("http://192.168.1.20:3000", false, true)]
        [InlineData("ws://cronsole.example.com", false, true)]
        [InlineData("http://192.168.1.20:3000", true, false)]   // explicit override
        [InlineData("not a url", true, true)]                   // override never excuses garbage
        [InlineData("ftp://localhost", false, true)]
        public void InsecureServerUrlRefusal_RefusesPlainRemoteOnly(string url, bool allow, bool refused)
        {
            (AgentConfig.InsecureServerUrlRefusal(url, allow) != null).Should().Be(refused);
        }
    }
}
